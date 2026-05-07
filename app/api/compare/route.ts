import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { offerA, offerB, stockGrowthAssumption = 0 } = await req.json();
    
    if (!offerA || !offerB) {
      return NextResponse.json({ error: 'offerA and offerB are required' }, { status: 400 });
    }

    // Apply stock growth assumption (e.g. 0.1 for 10% growth)
    // Over a typical 4 year vest, simplified: (stock * 4) * (1 + growth) / 4 -> stock * (1 + growth)
    // For a real scenario, we'd do compound interest per year. Let's do simple multiplier.
    const growthMultiplier = 1 + (Number(stockGrowthAssumption) / 100);

    const projectedOfferA_TC = offerA.baseSalary + offerA.bonus + (offerA.stock * growthMultiplier);
    const projectedOfferB_TC = offerB.baseSalary + offerB.bonus + (offerB.stock * growthMultiplier);

    const delta = projectedOfferA_TC - projectedOfferB_TC;
    const absDelta = Math.abs(delta);
    
    // Base diff
    const baseDelta = offerA.baseSalary - offerB.baseSalary;
    // Stock diff (projected)
    const stockDelta = (offerA.stock * growthMultiplier) - (offerB.stock * growthMultiplier);

    return NextResponse.json({
      success: true,
      data: {
        projectedOfferA_TC,
        projectedOfferB_TC,
        isABetter: delta > 0,
        absoluteDelta: absDelta,
        percentageDiff: projectedOfferB_TC === 0 ? 0 : (absDelta / projectedOfferB_TC) * 100,
        breakdown: {
          baseDelta,
          stockDelta
        }
      }
    });
  } catch (error) {
    console.error('Error in compare endpoint:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
