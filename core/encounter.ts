// Encounter building and statblock helpers.
// CR → XP: SRD 5.1 (CC-BY-4.0). XP budget per character: SRD 5.2 (CC-BY-4.0),
// "Low / Moderate / High" difficulty, which works with any 5e monster's XP.

/** XP awarded per challenge rating. */
export const XP_BY_CR: Record<string, number> = {
    "0": 10,
    "1/8": 25,
    "1/4": 50,
    "1/2": 100,
    "1": 200,
    "2": 450,
    "3": 700,
    "4": 1100,
    "5": 1800,
    "6": 2300,
    "7": 2900,
    "8": 3900,
    "9": 5000,
    "10": 5900,
    "11": 7200,
    "12": 8400,
    "13": 10000,
    "14": 11500,
    "15": 13000,
    "16": 15000,
    "17": 18000,
    "18": 20000,
    "19": 22000,
    "20": 25000,
    "21": 33000,
    "22": 41000,
    "23": 50000,
    "24": 62000,
    "25": 75000,
    "26": 90000,
    "27": 105000,
    "28": 120000,
    "29": 135000,
    "30": 155000,
};

/** CR as a number for sorting and filtering ("1/4" → 0.25). */
export function crValue(cr: string): number {
    const [num, den] = cr.trim().split("/");
    const value = den ? Number(num) / Number(den) : Number(num);
    return Number.isFinite(value) ? value : 0;
}

/** Parses "15 (13,000 XP)" or "1/4" into CR and XP. */
export function parseChallenge(challenge: string): { cr: string; xp: number } {
    const cr = challenge.replace(/^CR\s*/i, "").split("(")[0]!.trim();
    const xpMatch = challenge.match(/\(([\d,]+)\s*XP\)/i);
    const xp = xpMatch ? Number(xpMatch[1]!.replace(/,/g, "")) : (XP_BY_CR[cr] ?? 0);
    return { cr, xp };
}

export type Difficulty = "trivial" | "low" | "moderate" | "high" | "deadly";

/** XP budget per character by level (index 0 = level 1): [low, moderate, high]. */
export const XP_BUDGET_PER_CHARACTER: readonly (readonly [number, number, number])[] = [
    [50, 75, 100],
    [100, 150, 200],
    [150, 225, 400],
    [250, 375, 500],
    [500, 750, 1100],
    [600, 1000, 1400],
    [750, 1300, 1700],
    [1000, 1700, 2100],
    [1300, 2000, 2600],
    [1600, 2300, 3100],
    [1900, 2900, 4100],
    [2200, 3700, 4700],
    [2600, 4200, 5400],
    [2900, 4900, 6200],
    [3300, 5400, 7800],
    [3800, 6100, 9800],
    [4500, 7200, 11700],
    [5000, 8700, 14200],
    [5500, 10700, 17200],
    [6400, 13200, 22000],
];

export type EncounterBudget = { low: number; moderate: number; high: number };

/** Total XP budget for a party, given each character's level. */
export function encounterBudget(levels: readonly number[]): EncounterBudget {
    return levels.reduce<EncounterBudget>(
        (sum, level) => {
            const row = XP_BUDGET_PER_CHARACTER[Math.min(20, Math.max(1, Math.trunc(level) || 1)) - 1]!;
            return { low: sum.low + row[0], moderate: sum.moderate + row[1], high: sum.high + row[2] };
        },
        { low: 0, moderate: 0, high: 0 }
    );
}

/** Sum of monster XP ({ xp, count }). */
export function encounterXp(monsters: readonly { xp: number; count?: number }[]): number {
    return monsters.reduce((sum, m) => sum + m.xp * (m.count ?? 1), 0);
}

/**
 * Rough label for an encounter: below half the low budget is trivial, above
 * 1.5× the high budget is deadly; otherwise the highest budget it reaches.
 */
export function difficulty(xp: number, budget: EncounterBudget): Difficulty {
    if (budget.high === 0) return "trivial";
    if (xp > budget.high * 1.5) return "deadly";
    if (xp > budget.moderate) return "high";
    if (xp > budget.low) return "moderate";
    if (xp >= budget.low / 2) return "low";
    return "trivial";
}

/** "135 (18d10 + 36)" → { average: 135, formula: "18d10+36" }. */
export function parseHitPoints(hitPoints: string): { average: number; formula?: string } {
    const average = Number.parseInt(hitPoints, 10);
    const formula = hitPoints.match(/\(([^)]+)\)/)?.[1]?.replace(/\s+/g, "");
    return { average: Number.isFinite(average) ? average : 0, ...(formula && /d/.test(formula) ? { formula } : {}) };
}

/** "17 (Natural Armor)" → 17. */
export function armorClassValue(armorClass: string): number {
    const value = Number.parseInt(armorClass, 10);
    return Number.isFinite(value) ? value : 10;
}

/** "(+2)" or "14" (a score) → the modifier. */
export function abilityModifierFrom(modOrScore: string): number {
    const mod = modOrScore.match(/\(([+-−]?\d+)\)/)?.[1];
    if (mod) return Number.parseInt(mod.replace("−", "-"), 10);
    const score = Number.parseInt(modOrScore, 10);
    return Number.isFinite(score) ? Math.floor((score - 10) / 2) : 0;
}
