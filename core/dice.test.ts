import { describe, expect, it } from "vitest";
import { createRng } from "./rng";
import { rollD100, rollFormula, rollSingle } from "./dice";

describe("dice", () => {
    it("rolls a formula with modifier", () => {
        const roll = rollFormula("2d6 + 3", createRng(1));
        expect(roll).not.toBeNull();
        expect(roll!.formula).toBe("2d6+3");
        expect(roll!.details.modifier).toBe(3);
        const [group] = roll!.details.dice;
        expect(group!.rolls).toHaveLength(2);
        expect(roll!.total).toBe(group!.total + 3);
    });

    it("handles several dice groups and a negative modifier", () => {
        const roll = rollFormula("1d8+1d6-1", createRng(2))!;
        expect(roll.details.dice.map((d) => d.type)).toEqual(["1d8", "1d6"]);
        expect(roll.details.modifier).toBe(-1);
    });

    it("returns null without dice", () => {
        expect(rollFormula("hello")).toBeNull();
    });

    it("advantage keeps the higher, disadvantage the lower roll", () => {
        const adv = rollSingle("d20", "advantage", createRng(5));
        expect(adv.total).toBe(Math.max(...adv.details.dice[0]!.rolls));
        expect(adv.details.advantage).toBe(true);
        const dis = rollSingle("d20", "disadvantage", createRng(5));
        expect(dis.total).toBe(Math.min(...dis.details.dice[0]!.rolls));
    });

    it("d100 stays within 1..100", () => {
        const rng = createRng(11);
        for (let i = 0; i < 500; i++) {
            const { result } = rollD100(rng);
            expect(result).toBeGreaterThanOrEqual(1);
            expect(result).toBeLessThanOrEqual(100);
        }
        expect(rollD100(() => 0.95).result).toBe(100); // two 10s -> "00" -> 100
    });
});
