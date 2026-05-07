/**
 * Utility functions for True Cost of Living (TCOL) and tax estimation.
 * This is a heuristic model to adjust total compensation based on location.
 */

// Simplified federal tax estimator (approximate effective tax rates)
// These are not marginal, but rough effective rates to keep it simple.
function estimateFederalTax(salary: number): number {
  if (salary <= 50000) return salary * 0.10;
  if (salary <= 100000) return salary * 0.15;
  if (salary <= 200000) return salary * 0.22;
  if (salary <= 400000) return salary * 0.28;
  return salary * 0.32;
}

interface LocationData {
  stateTaxRate: number; // Approximate effective state/local tax rate
  colIndex: number;     // Cost of living index (1.0 = national average)
}

// Map of major tech hubs
// colIndex > 1 means it's more expensive than average.
const LOCATION_MAP: Record<string, LocationData> = {
  // California
  "San Francisco, CA": { stateTaxRate: 0.093, colIndex: 1.8 },
  "San Francisco": { stateTaxRate: 0.093, colIndex: 1.8 },
  "San Jose, CA": { stateTaxRate: 0.093, colIndex: 1.7 },
  "San Jose": { stateTaxRate: 0.093, colIndex: 1.7 },
  "Los Angeles, CA": { stateTaxRate: 0.093, colIndex: 1.5 },
  "Los Angeles": { stateTaxRate: 0.093, colIndex: 1.5 },
  
  // New York
  "New York, NY": { stateTaxRate: 0.09, colIndex: 1.8 }, // Includes NYC local tax approx
  "New York": { stateTaxRate: 0.09, colIndex: 1.8 },
  "NYC": { stateTaxRate: 0.09, colIndex: 1.8 },
  
  // Washington
  "Seattle, WA": { stateTaxRate: 0.0, colIndex: 1.5 },
  "Seattle": { stateTaxRate: 0.0, colIndex: 1.5 },
  
  // Texas
  "Austin, TX": { stateTaxRate: 0.0, colIndex: 1.1 },
  "Austin": { stateTaxRate: 0.0, colIndex: 1.1 },
  "Dallas, TX": { stateTaxRate: 0.0, colIndex: 1.05 },
  
  // Illinois
  "Chicago, IL": { stateTaxRate: 0.0495, colIndex: 1.2 },
  "Chicago": { stateTaxRate: 0.0495, colIndex: 1.2 },
  
  // UK
  "London, UK": { stateTaxRate: 0.4, colIndex: 1.6 }, // Higher baseline for UK tax/NI
  "London": { stateTaxRate: 0.4, colIndex: 1.6 },
};

// Default fallback for unknown US locations
const DEFAULT_LOCATION_DATA: LocationData = {
  stateTaxRate: 0.05, // Average US state tax
  colIndex: 1.0,      // National average
};

/**
 * Calculates the "Real Purchasing Power" or Adjusted Total Comp
 * @param totalComp Raw total compensation in USD
 * @param location String location (e.g. "San Francisco, CA", "Remote")
 * @returns Adjusted compensation value
 */
export function calculateTCOL(totalComp: number, location: string | null): number {
  if (!totalComp) return 0;

  // 1. Determine location data
  let locData = DEFAULT_LOCATION_DATA;
  
  if (location) {
    const isRemote = location.toLowerCase().includes("remote");
    if (isRemote) {
      // Remote workers often live in lower COL areas or varied tax areas.
      // We'll use a standard baseline.
      locData = { stateTaxRate: 0.05, colIndex: 1.0 };
    } else {
      // Try to find an exact match or partial match
      const matchedKey = Object.keys(LOCATION_MAP).find(k => 
        location.toLowerCase().includes(k.toLowerCase())
      );
      
      if (matchedKey) {
        locData = LOCATION_MAP[matchedKey];
      }
    }
  }

  // 2. Deduct taxes
  const fedTax = estimateFederalTax(totalComp);
  const stateTax = totalComp * locData.stateTaxRate;
  const netIncome = totalComp - fedTax - stateTax;

  // 3. Adjust for Cost of Living
  // If net income is $100k, and you live in SF (colIndex 1.8),
  // it feels like $55k in an average US city.
  const adjustedPurchasingPower = netIncome / locData.colIndex;

  // 4. Return the adjusted value (we can floor/round it for cleaner UI)
  return Math.round(adjustedPurchasingPower);
}
