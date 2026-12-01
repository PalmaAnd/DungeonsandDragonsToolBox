// Spell compendium types and helpers (moved out of lib/spells.ts).
//
// The data file is ~400 KB, so it is only loaded on demand through
// loadSpells(); the helpers below take the records as an argument.

export interface SpellRecord {
    name: string;
    classes: string;
    level: number;
    school: string;
    ritual: boolean;
    castingTime: string;
    range: string;
    components: string;
    material: string;
    duration: string;
    description: string;
}

export type SpellSummary = Omit<SpellRecord, "description" | "material">;

// `description` alone accounts for ~85% of a spell record's size, so list
// views only need these summary fields.
export function toSpellSummary(spell: SpellRecord): SpellSummary {
    return {
        name: spell.name,
        classes: spell.classes,
        level: spell.level,
        school: spell.school,
        ritual: spell.ritual,
        castingTime: spell.castingTime,
        range: spell.range,
        components: spell.components,
        duration: spell.duration,
    };
}

export function findSpell(
    spells: readonly SpellRecord[],
    name: string
): SpellRecord | null {
    return (
        spells.find((s) => s.name.toLowerCase() === name.toLowerCase()) ?? null
    );
}

/** Lazily loads every spell record (code-split in bundlers). */
export async function loadSpells(): Promise<SpellRecord[]> {
    const data = await import("../../data/spells.json");
    return data.default as SpellRecord[];
}
