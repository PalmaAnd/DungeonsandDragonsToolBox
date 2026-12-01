// Magic item shop generator (moved out of components/shop-generator.tsx).

import itemsData from "../../data/items.json";
import { chance, defaultRng, int, pick, sample, type Rng } from "../rng";

export type ShopStatus = "poor" | "modest" | "prosperous" | "wealthy" | "luxurious";
export type ItemRarity = "Common" | "Uncommon" | "Rare" | "Very Rare" | "Legendary";

export const SHOP_STATUSES: ShopStatus[] = ["poor", "modest", "prosperous", "wealthy", "luxurious"];

export type ShopItem = {
    name: string;
    type: string;
    description: string;
    basePrice: number;
    rarity?: string;
    adjustedPrice?: number;
};

export type ShopData = {
    magicalItems: ShopItem[];
    normalItems: ShopItem[];
    shopNames: string[];
    shopkeeperRaces: string[];
    shopkeeperTraits: string[];
    shopkeeperQuirks: string[];
    shopAtmospheres: string[];
    shopSpecialties: string[];
};

export type ShopDetails = {
    name: string;
    shopkeeperName: string;
    shopkeeperRace: string;
    shopkeeperTrait: string;
    shopkeeperQuirk: string;
    atmosphere: string;
    specialty: string;
    status: ShopStatus;
    priceModifier: number;
};

export type Shop = { details: ShopDetails; inventory: ShopItem[] };

export const DEFAULT_SHOP_DATA: ShopData = itemsData;

const FIRST_NAMES = [
    "Aldric",
    "Elara",
    "Thorne",
    "Lyra",
    "Gareth",
    "Seraphina",
    "Dorian",
    "Isolde",
    "Cedric",
    "Rowena",
    "Finnian",
    "Thalia",
    "Orion",
    "Elowen",
    "Alaric",
    "Octavia",
];
const LAST_NAMES = [
    "Blackwood",
    "Silverstone",
    "Thornfield",
    "Nightshade",
    "Brightwater",
    "Ironheart",
    "Stormwind",
    "Moonshadow",
    "Flameheart",
    "Frostweaver",
    "Starfall",
    "Wildborne",
];

const PRICE_MODIFIERS: Record<ShopStatus, number> = {
    poor: 0.8,
    modest: 1.0,
    prosperous: 1.2,
    wealthy: 1.5,
    luxurious: 2.0,
};

type RarityChances = Record<"common" | "uncommon" | "rare" | "veryRare" | "legendary", number>;

const RARITY_CHANCES: Record<ShopStatus, RarityChances> = {
    poor: { common: 0.8, uncommon: 0.2, rare: 0, veryRare: 0, legendary: 0 },
    modest: { common: 0.6, uncommon: 0.35, rare: 0.05, veryRare: 0, legendary: 0 },
    prosperous: { common: 0.4, uncommon: 0.4, rare: 0.15, veryRare: 0.05, legendary: 0 },
    wealthy: { common: 0.2, uncommon: 0.4, rare: 0.3, veryRare: 0.09, legendary: 0.01 },
    luxurious: { common: 0.1, uncommon: 0.3, rare: 0.4, veryRare: 0.15, legendary: 0.05 },
};

// [min, max] number of magical and normal items stocked.
const STOCK_SIZE: Record<ShopStatus, { magical: [number, number]; normal: [number, number] }> = {
    poor: { magical: [0, 1], normal: [5, 10] },
    modest: { magical: [1, 3], normal: [8, 15] },
    prosperous: { magical: [3, 6], normal: [10, 20] },
    wealthy: { magical: [5, 10], normal: [15, 25] },
    luxurious: { magical: [8, 15], normal: [20, 30] },
};

const RARITY_ORDER: Record<ItemRarity, number> = {
    Common: 1,
    Uncommon: 2,
    Rare: 3,
    "Very Rare": 4,
    Legendary: 5,
};

export function getShopPriceModifier(status: ShopStatus): number {
    return PRICE_MODIFIERS[status] ?? 1.0;
}

export function generateShopkeeperName(rng: Rng = defaultRng): string {
    return `${pick(FIRST_NAMES, rng)} ${pick(LAST_NAMES, rng)}`;
}

function rarityKey(rarity: string | undefined): keyof RarityChances {
    switch (rarity?.toLowerCase()) {
        case "uncommon":
            return "uncommon";
        case "rare":
            return "rare";
        case "very rare":
            return "veryRare";
        case "legendary":
            return "legendary";
        default:
            return "common";
    }
}

/** Price with ±10% haggling noise, scaled by the shop's status. */
function adjustPrice(item: ShopItem, priceModifier: number, rng: Rng): number {
    const randomFactor = 0.9 + rng() * 0.2;
    return Math.round(item.basePrice * priceModifier * randomFactor);
}

function compareItems(a: ShopItem, b: ShopItem): number {
    if (a.type !== b.type) return a.type.localeCompare(b.type);
    const aRarity = RARITY_ORDER[a.rarity as ItemRarity] ?? 0;
    const bRarity = RARITY_ORDER[b.rarity as ItemRarity] ?? 0;
    if (aRarity !== bRarity) return bRarity - aRarity;
    return a.name.localeCompare(b.name);
}

/** A fresh, sorted inventory for a shop of the given status. */
export function generateShopInventory(
    status: ShopStatus,
    priceModifier: number = getShopPriceModifier(status),
    rng: Rng = defaultRng,
    data: ShopData = DEFAULT_SHOP_DATA,
): ShopItem[] {
    const chances = RARITY_CHANCES[status];
    const availableMagical = data.magicalItems.filter((item) =>
        chance(chances[rarityKey(item.rarity)], rng),
    );
    const size = STOCK_SIZE[status];
    const magicalCount = int(size.magical[0], size.magical[1], rng);
    const normalCount = int(size.normal[0], size.normal[1], rng);

    const withPrice = (item: ShopItem): ShopItem => ({
        ...item,
        adjustedPrice: adjustPrice(item, priceModifier, rng),
    });

    return [
        ...sample(availableMagical, magicalCount, rng).map(withPrice),
        ...sample(data.normalItems, normalCount, rng).map(withPrice),
    ].sort(compareItems);
}

export function generateShopDetails(
    status: ShopStatus = "modest",
    rng: Rng = defaultRng,
    data: ShopData = DEFAULT_SHOP_DATA,
): ShopDetails {
    return {
        name: pick(data.shopNames, rng),
        shopkeeperName: generateShopkeeperName(rng),
        shopkeeperRace: pick(data.shopkeeperRaces, rng),
        shopkeeperTrait: pick(data.shopkeeperTraits, rng),
        shopkeeperQuirk: pick(data.shopkeeperQuirks, rng),
        atmosphere: pick(data.shopAtmospheres, rng),
        specialty: pick(data.shopSpecialties, rng),
        status,
        priceModifier: getShopPriceModifier(status),
    };
}

export function generateShop(
    status: ShopStatus = "modest",
    rng: Rng = defaultRng,
    data: ShopData = DEFAULT_SHOP_DATA,
): Shop {
    const details = generateShopDetails(status, rng, data);
    return {
        details,
        inventory: generateShopInventory(status, details.priceModifier, rng, data),
    };
}
