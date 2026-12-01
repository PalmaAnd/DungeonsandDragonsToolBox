import { describe, expect, it } from "vitest";
import { chance, createRng, int, pick, sample, weighted } from "./rng";

describe("rng", () => {
    it("is deterministic for the same seed", () => {
        const a = createRng(42);
        const b = createRng(42);
        const seqA = Array.from({ length: 5 }, () => a());
        const seqB = Array.from({ length: 5 }, () => b());
        expect(seqA).toEqual(seqB);
        expect(createRng("dragon")()).toBe(createRng("dragon")());
        expect(createRng(1)()).not.toBe(createRng(2)());
    });

    it("stays within [0, 1)", () => {
        const rng = createRng(7);
        for (let i = 0; i < 1000; i++) {
            const value = rng();
            expect(value).toBeGreaterThanOrEqual(0);
            expect(value).toBeLessThan(1);
        }
    });

    it("int is inclusive on both ends", () => {
        const rng = createRng(3);
        const seen = new Set(Array.from({ length: 500 }, () => int(1, 4, rng)));
        expect([...seen].sort()).toEqual([1, 2, 3, 4]);
    });

    it("pick, sample, chance and weighted behave", () => {
        const rng = createRng(9);
        expect(["a", "b"]).toContain(pick(["a", "b"], rng));
        expect(() => pick([], rng)).toThrow();
        const picked = sample([1, 2, 3, 4, 5], 3, rng);
        expect(new Set(picked).size).toBe(3);
        expect(sample([1, 2], 10, rng)).toHaveLength(2);
        expect(chance(0, rng)).toBe(false);
        expect(chance(1, rng)).toBe(true);
        expect(weighted({ only: 1, never: 0 }, rng)).toBe("only");
    });
});
