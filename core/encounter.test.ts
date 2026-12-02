import { describe, expect, it } from "vitest";
import {
    abilityModifierFrom,
    armorClassValue,
    crValue,
    difficulty,
    encounterBudget,
    encounterXp,
    parseChallenge,
    parseHitPoints,
    XP_BUDGET_PER_CHARACTER,
    XP_BY_CR,
} from "./encounter";
import { findMonster, loadMonsters } from "./compendium/monsters";

describe("encounter rules", () => {
    it("CR values and XP", () => {
        expect(Object.keys(XP_BY_CR)).toHaveLength(34);
        expect([crValue("1/8"), crValue("1/2"), crValue("5"), crValue("x")]).toEqual([0.125, 0.5, 5, 0]);
        expect(parseChallenge("15 (13,000 XP)")).toEqual({ cr: "15", xp: 13000 });
        expect(parseChallenge("CR 1/4")).toEqual({ cr: "1/4", xp: 50 });
    });

    it("every monster's XP matches its CR", async () => {
        for (const m of await loadMonsters()) {
            const { cr, xp } = parseChallenge(m.Challenge);
            // CR 0 creatures are listed as 0 or 10 XP.
            if (cr === "0") expect([0, 10]).toContain(xp);
            else expect(xp, m.name).toBe(XP_BY_CR[cr]);
        }
    });

    it("budgets and difficulty", () => {
        expect(XP_BUDGET_PER_CHARACTER).toHaveLength(20);
        expect(encounterBudget([1, 1, 1, 1])).toEqual({ low: 200, moderate: 300, high: 400 });
        expect(encounterBudget([5, 5, 5, 0])).toEqual({ low: 1550, moderate: 2325, high: 3400 });
        expect(encounterXp([{ xp: 50, count: 4 }, { xp: 100 }])).toBe(300);
        const budget = encounterBudget([1, 1, 1, 1]);
        expect([40, 150, 250, 350, 500, 700].map((xp) => difficulty(xp, budget))).toEqual([
            "trivial",
            "low",
            "moderate",
            "high",
            "high",
            "deadly",
        ]);
        expect(difficulty(100, encounterBudget([]))).toBe("trivial");
    });

    it("statblock helpers", async () => {
        expect(parseHitPoints("135 (18d10 + 36)")).toEqual({ average: 135, formula: "18d10+36" });
        expect(parseHitPoints("1 (1d4 - 1)")).toEqual({ average: 1, formula: "1d4-1" });
        expect(parseHitPoints("5")).toEqual({ average: 5 });
        expect(armorClassValue("17 (Natural Armor)")).toBe(17);
        expect(armorClassValue("10 ")).toBe(10);
        expect(abilityModifierFrom("(+2)")).toBe(2);
        expect(abilityModifierFrom("(-1)")).toBe(-1);
        expect(abilityModifierFrom("14")).toBe(2);
        const goblin = findMonster(await loadMonsters(), "goblin");
        expect(goblin && parseChallenge(goblin.Challenge).xp).toBe(50);
    });
});
