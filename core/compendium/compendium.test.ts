import { describe, expect, it } from "vitest";
import { deriveMonsterFields, findMonster, loadMonsters, toMonsterSummary } from "./monsters";
import { findSpell, loadSpells, toSpellSummary } from "./spells";

describe("compendium", () => {
    it("loads and looks up monsters", async () => {
        const monsters = await loadMonsters();
        expect(monsters.length).toBeGreaterThan(300);
        const aboleth = findMonster(monsters, "aboleth");
        expect(aboleth).toMatchObject({ name: "Aboleth", size: "Large", type: "Aberration", cr: "10" });
        expect(toMonsterSummary(monsters[0]!)).not.toHaveProperty("Actions");
        expect(findMonster(monsters, "not a monster")).toBeNull();
    });

    it("derives fields from meta and challenge", () => {
        expect(
            deriveMonsterFields({ meta: "Tiny beast, unaligned", Challenge: "1/4 (50 XP)" } as never),
        ).toEqual({ size: "Tiny", type: "Beast", alignment: "unaligned", cr: "1/4" });
    });

    it("loads and looks up spells", async () => {
        const spells = await loadSpells();
        expect(spells.length).toBeGreaterThan(300);
        expect(findSpell(spells, "ACID SPLASH")?.level).toBe(0);
        expect(toSpellSummary(spells[0]!)).not.toHaveProperty("description");
    });
});
