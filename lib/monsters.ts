import monstersData from "@/data/monsters.json";
import {
    findMonster,
    toMonsterSummary,
    type MonsterDetail,
    type MonsterRecord,
    type MonsterSummary,
} from "@/core/compendium/monsters";

export type {
    MonsterDerivedFields,
    MonsterDetail,
    MonsterRecord,
    MonsterSummary,
} from "@/core/compendium/monsters";

export function getMonsterSummaries(): MonsterSummary[] {
    return (monstersData as MonsterRecord[]).map(toMonsterSummary);
}

export function getMonsterByName(name: string): MonsterDetail | null {
    return findMonster(monstersData as MonsterRecord[], name);
}
