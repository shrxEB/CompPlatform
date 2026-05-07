// Normalize company name (VERY IMPORTANT for data consistency)
export function normalizeCompany(company: string): string {
  if (!company) return "";

  return company
    .toLowerCase()
    .trim()
    // remove punctuation like commas, periods
    .replace(/[.,]/g, "")
    // remove common suffixes
    .replace(
      /\b(inc|llc|corp|corporation|ltd|limited|pvt|pvt\s*ltd)\b/g,
      ""
    )
    .replace(/\s+/g, " ") // collapse multiple spaces
    .trim();
}

// Determine standardized level from job title
export function determineLevel(title: string): string {
  if (!title) return "L4"; // default mid-level

  const t = title.toLowerCase().trim();

  // 🏆 L8 — Distinguished / Fellow
  if (
    t.includes("distinguished") ||
    t.includes("fellow") ||
    t.match(/\b(l8|level 8)\b/)
  ) {
    return "L8";
  }

  // 🧠 L7 — Principal / Architect
  if (
    t.includes("principal") ||
    t.includes("architect") ||
    t.match(/\b(l7|level 7)\b/)
  ) {
    return "L7";
  }

  // 🧠 L6 — Staff / Lead
  if (
    t.includes("staff") ||
    t.includes("tech lead") ||
    t.includes("lead") ||
    t.match(/\b(l6|level 6)\b/)
  ) {
    return "L6";
  }

  // ⚙️ L5 — Senior
  if (
    t.includes("senior") ||
    t.match(/\b(sr|snr)\b/) ||
    t.includes("sde 3") ||
    t.includes("sde iii") ||
    t.includes("swe 3") ||
    t.includes("swe iii") ||
    t.match(/\b(l5|level 5)\b/)
  ) {
    return "L5";
  }

  // 🔰 L3 — Entry Level
  if (
    t.includes("intern") ||
    t.includes("trainee") ||
    t.includes("entry") ||
    t.includes("new grad") ||
    t.includes("junior") ||
    t.includes("associate") ||
    t.includes("sde 1") ||
    t.includes("sde i") ||
    t.includes("swe 1") ||
    t.includes("swe i") ||
    t.match(/\b(l3|level 3)\b/)
  ) {
    return "L3";
  }

  // ⚙️ Default → L4 (mid-level)
  return "L4";
}

// Decide final level (IMPORTANT SYSTEM LOGIC)
export function resolveLevel(
  providedLevel: string | undefined,
  title: string
): string {
  if (providedLevel && providedLevel.trim() !== "") {
    return providedLevel.trim().toUpperCase();
  }

  return determineLevel(title);
}