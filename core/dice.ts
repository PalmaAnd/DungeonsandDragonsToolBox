// Dice rolling and dice-notation parsing (moved out of components/dice-roller.tsx).

import { defaultRng, type Rng } from "./rng";

export type DieType = "d4" | "d6" | "d8" | "d10" | "d12" | "d20" | "d100";

export const DIE_TYPES: DieType[] = ["d4", "d6", "d8", "d10", "d12", "d20", "d100"];

export type DiceGroupResult = {
    type: string; // e.g. "d20" or "3d6"
    rolls: number[];
    total: number;
};

export type DiceRoll = {
    formula: string;
    total: number;
    details: {
        dice: DiceGroupResult[];
        modifier?: number;
        advantage?: boolean;
        disadvantage?: boolean;
        d100Details?: { tens: number; ones: number };
    };
};

export function rollDie(sides: number, rng: Rng = defaultRng): number {
    return Math.floor(rng() * sides) + 1;
}

/** Percentile roll with two d10s (tens and ones); 00 + 0 counts as 100. */
export function rollD100(rng: Rng = defaultRng): { result: number; tens: number; ones: number } {
    const tens = rollDie(10, rng) % 10;
    const ones = rollDie(10, rng) % 10;
    const result = tens * 10 + ones;
    return { result: result === 0 ? 100 : result, tens, ones };
}

function sidesOf(die: DieType): number {
    return Number.parseInt(die.substring(1), 10);
}

/** A single die, optionally with advantage or disadvantage (roll twice, keep best/worst). */
export function rollSingle(
    die: DieType,
    mode: "normal" | "advantage" | "disadvantage" = "normal",
    rng: Rng = defaultRng,
): DiceRoll {
    if (mode === "normal") {
        if (die === "d100") {
            const { result, tens, ones } = rollD100(rng);
            return {
                formula: die,
                total: result,
                details: {
                    dice: [{ type: die, rolls: [result], total: result }],
                    d100Details: { tens, ones },
                },
            };
        }
        const result = rollDie(sidesOf(die), rng);
        return {
            formula: die,
            total: result,
            details: { dice: [{ type: die, rolls: [result], total: result }] },
        };
    }

    const first = rollDie(sidesOf(die), rng);
    const second = rollDie(sidesOf(die), rng);
    const advantage = mode === "advantage";
    const total = advantage ? Math.max(first, second) : Math.min(first, second);
    return {
        formula: `${die} (${advantage ? "Advantage" : "Disadvantage"})`,
        total,
        details: {
            dice: [{ type: die, rolls: [first, second], total }],
            ...(advantage ? { advantage: true } : { disadvantage: true }),
        },
    };
}

/**
 * Rolls a formula like "2d6+3", "d20", "1d8+1d6-1". Returns null when the
 * formula contains no dice.
 */
export function rollFormula(formula: string, rng: Rng = defaultRng): DiceRoll | null {
    const clean = formula.replace(/\s/g, "").toLowerCase();
    const matches = [...clean.matchAll(/(\d*)d(\d+)([+-]\d+)?/g)];
    if (matches.length === 0) return null;

    const modifierMatch = clean.match(/([+-]\d+)$/);
    const modifier = modifierMatch?.[1] ? Number.parseInt(modifierMatch[1], 10) : 0;

    const dice: DiceGroupResult[] = matches.map((match) => {
        const count = Number.parseInt(match[1] ?? "", 10) || 1;
        const sides = Number.parseInt(match[2] ?? "", 10);
        const rolls = Array.from({ length: count }, () =>
            sides === 100 ? rollD100(rng).result : rollDie(sides, rng),
        );
        return {
            type: `${count}d${sides}`,
            rolls,
            total: rolls.reduce((sum, roll) => sum + roll, 0),
        };
    });

    return {
        formula: clean,
        total: dice.reduce((sum, group) => sum + group.total, 0) + modifier,
        details: {
            dice,
            modifier: modifier !== 0 ? modifier : undefined,
        },
    };
}
