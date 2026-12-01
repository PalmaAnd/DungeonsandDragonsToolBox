// Item and special-material reference data.

import itemsData from "../../data/items.json";
import materialsData from "../../data/special-materials.json";
import type { ShopItem } from "../generators/shop";

export type SpecialMaterial = { name: string; properties: string; source: string };
export type MaterialSource = { abbreviation: string; name: string };
export type SpecialMaterialsData = {
    armor: SpecialMaterial[];
    misc: SpecialMaterial[];
    weaponry: SpecialMaterial[];
    gems: SpecialMaterial[];
    templates: SpecialMaterial[];
    sources: MaterialSource[];
};

export const MAGICAL_ITEMS: ShopItem[] = itemsData.magicalItems;
export const MUNDANE_ITEMS: ShopItem[] = itemsData.normalItems;
export const SPECIAL_MATERIALS: SpecialMaterialsData = materialsData;
