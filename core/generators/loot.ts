// Treasure / loot generator (moved out of components/loot-generator.tsx).

import lootData from "../../data/loot-generator.json";
import { chance, defaultRng, int, pick, type Rng } from "../rng";

export type LootData = typeof lootData;

export type LootItemType =
    | "common"
    | "uncommon"
    | "rare"
    | "veryRare"
    | "legendary"
    | "gem"
    | "artObject";

export type LootItem = {
    name: string;
    description: string;
    value: string;
    type: LootItemType;
};

export type Loot = {
    gold: number;
    container: string;
    items: LootItem[];
};

export type LootTier = "low" | "medium" | "high" | "legendary";

export type LootOptions = {
    tier?: LootTier | string;
    includeGems?: boolean;
    includeArtObjects?: boolean;
    includeMagicItems?: boolean;
};

type MagicRarity = "common" | "uncommon" | "rare" | "veryRare" | "legendary";

// Per tier: chance of the lower rarity, otherwise the higher one.
const MAGIC_ITEM_ODDS: Record<LootTier, [number, MagicRarity, MagicRarity]> = {
    low: [0.8, "common", "uncommon"],
    medium: [0.6, "uncommon", "rare"],
    high: [0.5, "rare", "veryRare"],
    legendary: [0.7, "veryRare", "legendary"],
};

export const LOOT_TIERS = lootData.tiers;

export function generateLoot(
    options: LootOptions = {},
    rng: Rng = defaultRng,
    data: LootData = lootData,
): Loot {
    const {
        tier = "low",
        includeGems = true,
        includeArtObjects = true,
        includeMagicItems = true,
    } = options;
    const selectedTier = data.tiers.find((t) => t.name === tier) ?? data.tiers[0];
    if (!selectedTier) throw new Error("Loot data has no tiers");

    const [goldMin = 0, goldMax = 0] = selectedTier.goldRange;
    const gold = int(goldMin, goldMax, rng);
    const container = pick(data.containers, rng);
    const items: LootItem[] = [];

    const commonCount = int(1, 3, rng);
    for (let i = 0; i < commonCount; i++) {
        items.push({ ...pick(data.items.common, rng), type: "common" });
    }

    if (includeGems && chance(selectedTier.gemChance, rng)) {
        const gemCount = int(1, 2, rng);
        for (let i = 0; i < gemCount; i++) {
            items.push({ ...pick(data.gems, rng), type: "gem" });
        }
    }

    if (includeArtObjects && chance(selectedTier.artObjectChance, rng)) {
        items.push({ ...pick(data.artObjects, rng), type: "artObject" });
    }

    if (includeMagicItems && chance(selectedTier.magicItemChance, rng)) {
        const odds = MAGIC_ITEM_ODDS[tier as LootTier];
        if (odds) {
            const [lowerChance, lower, higher] = odds;
            const rarity = chance(lowerChance, rng) ? lower : higher;
            items.push({ ...pick(data.items[rarity], rng), type: rarity });
        }
    }

    return { gold, container, items };
}

/** Parses "1,500 gp", "25 sp", "8 cp" into gold pieces. Unknown formats count as 0. */
export function parseValueInGold(value: string): number {
    const match = value.match(/(\d+,?\d*)/);
    if (!match?.[1]) return 0;
    const amount = Number.parseInt(match[1].replace(/,/g, ""), 10);
    if (value.includes("cp")) return amount / 100;
    if (value.includes("sp")) return amount / 10;
    return amount;
}

/** Gold plus the value of every item, rounded to whole gold pieces. */
export function getLootTotalValue(loot: Loot): number {
    return Math.round(
        loot.items.reduce((total, item) => total + parseValueInGold(item.value), loot.gold),
    );
}
