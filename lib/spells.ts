import spellsData from "@/data/spells.json";
import {
    findSpell,
    toSpellSummary,
    type SpellRecord,
    type SpellSummary,
} from "@/core/compendium/spells";

export type { SpellRecord, SpellSummary } from "@/core/compendium/spells";

export function getSpellSummaries(): SpellSummary[] {
    return (spellsData as SpellRecord[]).map(toSpellSummary);
}

export function getSpellByName(name: string): SpellRecord | null {
    return findSpell(spellsData as SpellRecord[], name);
}
