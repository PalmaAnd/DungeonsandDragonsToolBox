import { describe, expect, it } from "vitest";
import {
    abilityModifier,
    ARMOR,
    CLASS_NAMES,
    CLASS_RULES,
    CONDITIONS,
    FULL_CASTER_SLOTS,
    levelForXp,
    maxSpellLevel,
    pactMagic,
    POINT_BUY_COST,
    proficiencyBonus,
    SKILLS,
    spellSlotsFor,
    STANDARD_ARRAY,
    XP_THRESHOLDS,
} from "./rules";
import { calculateSpellSlots, getClassFeaturesByLevel } from "./calculations";
import enhanced from "../../data/enhanced-character.json";
import { ENHANCED_CHARACTER_DATA } from "./data";

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe("SRD 5.1 rules tables", () => {
    it("ability modifiers and proficiency bonus", () => {
        expect([1, 8, 9, 10, 11, 12, 15, 20, 30].map(abilityModifier)).toEqual([-5, -1, -1, 0, 0, 1, 2, 5, 10]);
        expect(Array.from({ length: 20 }, (_, i) => proficiencyBonus(i + 1))).toEqual([
            2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6,
        ]);
        expect(proficiencyBonus(0)).toBe(2);
        expect(proficiencyBonus(99)).toBe(6);
    });

    it("XP thresholds", () => {
        expect(XP_THRESHOLDS).toHaveLength(20);
        expect(levelForXp(0)).toBe(1);
        expect(levelForXp(299)).toBe(1);
        expect(levelForXp(300)).toBe(2);
        expect(levelForXp(6500)).toBe(5);
        expect(levelForXp(1_000_000)).toBe(20);
    });

    it("has 18 skills and 15 conditions", () => {
        expect(SKILLS).toHaveLength(18);
        expect(new Set(SKILLS.map((s) => s.name)).size).toBe(18);
        expect(CONDITIONS).toHaveLength(15);
    });

    it("full-caster slot table matches the SRD totals", () => {
        expect(FULL_CASTER_SLOTS).toHaveLength(20);
        // Total slots at levels 1, 5, 11, 17 and 20.
        expect([1, 5, 11, 17, 20].map((l) => sum(FULL_CASTER_SLOTS[l - 1]!))).toEqual([2, 9, 16, 19, 22]);
        expect(maxSpellLevel("full", 17)).toBe(9);
    });

    it("half casters and warlocks", () => {
        expect(spellSlotsFor("half", 1)).toEqual([]);
        expect(spellSlotsFor("half", 2)).toEqual([2]);
        expect(spellSlotsFor("half", 5)).toEqual([4, 2]);
        expect(spellSlotsFor("half", 20)).toEqual([4, 3, 3, 3, 2]);
        expect(pactMagic(1)).toEqual({ slots: 1, slotLevel: 1 });
        expect(pactMagic(2)).toEqual({ slots: 2, slotLevel: 1 });
        expect(pactMagic(5)).toEqual({ slots: 2, slotLevel: 3 });
        expect(pactMagic(11)).toEqual({ slots: 3, slotLevel: 5 });
        expect(pactMagic(20)).toEqual({ slots: 4, slotLevel: 5 });
        expect(spellSlotsFor("pact", 5)).toEqual([0, 0, 2]);
        expect(spellSlotsFor("none", 20)).toEqual([]);
    });

    it("every class is complete", () => {
        expect(CLASS_NAMES).toHaveLength(12);
        for (const name of CLASS_NAMES) {
            const rules = CLASS_RULES[name]!;
            expect(rules.features).toHaveLength(20);
            expect(rules.features[0]!.length).toBeGreaterThan(0);
            for (const level of rules.asiLevels) {
                expect(rules.features[level - 1]).toContain("Ability Score Improvement");
            }
            if (rules.caster !== "none" && rules.caster !== "half") expect(rules.cantrips).toHaveLength(20);
            // Matches the hit die in the character data.
            expect(`d${rules.hitDie}`).toBe((enhanced.classes as Record<string, { hitDie: string }>)[name]?.hitDie);
        }
        expect(CLASS_RULES.Fighter!.asiLevels).toEqual([4, 6, 8, 12, 14, 16, 19]);
        expect(CLASS_RULES.Wizard!.cantrips![9]).toBe(5);
    });

    it("armor table", () => {
        expect(ARMOR).toHaveLength(12);
        expect(ARMOR.find((a) => a.name === "Plate")).toMatchObject({ base: 18, dexCap: 0 });
        expect(ARMOR.filter((a) => a.category === "medium").every((a) => a.dexCap === 2)).toBe(true);
    });

    it("standard array and point buy", () => {
        expect(sum(STANDARD_ARRAY)).toBe(72);
        // Standard array costs exactly the point-buy budget.
        expect(sum(STANDARD_ARRAY.map((s) => POINT_BUY_COST[s] ?? 0))).toBe(27);
    });
});

describe("calculations use the full tables", () => {
    it("spell slots by class and level", () => {
        expect(calculateSpellSlots(1, "Wizard")).toEqual({ "1st": 2 });
        expect(calculateSpellSlots(9, "Cleric")).toEqual({ "1st": 4, "2nd": 3, "3rd": 3, "4th": 3, "5th": 1 });
        expect(calculateSpellSlots(5, "Warlock")).toEqual({ "3rd": 2 });
        expect(calculateSpellSlots(10, "Fighter")).toEqual({});
        expect(calculateSpellSlots(3, "Homebrew")).toEqual({});
    });

    it("class features by level", () => {
        expect(getClassFeaturesByLevel(1, "Fighter")).toEqual(["Fighting Style", "Second Wind"]);
        expect(getClassFeaturesByLevel(20, "Wizard")).toEqual(["Signature Spells"]);
        expect(getClassFeaturesByLevel(10, "Rogue")).toEqual(["Ability Score Improvement"]);
    });

    it("exposes the character data through core", () => {
        expect(Object.keys(ENHANCED_CHARACTER_DATA.races)).toContain("Tiefling");
        expect(ENHANCED_CHARACTER_DATA.equipment.armor.length).toBeGreaterThan(0);
    });

    it("includes the SRD races", () => {
        expect(Object.keys(enhanced.races)).toEqual(
            expect.arrayContaining(["Dragonborn", "Gnome", "Half-Elf", "Half-Orc", "Tiefling"]),
        );
    });
});
