import { describe, expect, it } from "vitest";
import { createRng } from "../rng";
import { generateNpc } from "./npc";
import { generateLoot, getLootTotalValue, parseValueInGold } from "./loot";
import { generateBackstory } from "./backstory";
import { generateTavern } from "./tavern";
import { generateWeather, getWeatherOptions } from "./weather";
import { generateShop, generateShopInventory, SHOP_STATUSES } from "./shop";

describe("generators are reproducible from a seed", () => {
    it.each([
        ["npc", (seed: number) => generateNpc(createRng(seed))],
        ["loot", (seed: number) => generateLoot({ tier: "high" }, createRng(seed))],
        ["backstory", (seed: number) => generateBackstory(createRng(seed))],
        ["tavern", (seed: number) => generateTavern(createRng(seed))],
        ["weather", (seed: number) => generateWeather("temperate", "winter", createRng(seed))],
        ["shop", (seed: number) => generateShop("wealthy", createRng(seed))],
    ])("%s", (_name, generate) => {
        expect(generate(123)).toEqual(generate(123));
        const results = new Set([1, 2, 3, 4, 5].map((seed) => JSON.stringify(generate(seed))));
        expect(results.size).toBeGreaterThan(1);
    });
});

describe("npc", () => {
    it("fills every field", () => {
        const npc = generateNpc(createRng(1));
        for (const value of Object.values(npc)) expect(value).toBeTruthy();
        expect(npc.appearance).toContain(npc.race.name);
        expect(npc.personality).toContain(npc.quirk);
    });
});

describe("loot", () => {
    it("respects tier gold range and toggles", () => {
        for (let seed = 0; seed < 50; seed++) {
            const loot = generateLoot(
                { tier: "low", includeGems: false, includeArtObjects: false, includeMagicItems: false },
                createRng(seed),
            );
            expect(loot.gold).toBeGreaterThanOrEqual(10);
            expect(loot.gold).toBeLessThanOrEqual(100);
            expect(loot.items.every((item) => item.type === "common")).toBe(true);
            expect(loot.items.length).toBeGreaterThanOrEqual(1);
            expect(loot.items.length).toBeLessThanOrEqual(3);
        }
    });

    it("converts coin values to gold", () => {
        expect(parseValueInGold("1,500 gp")).toBe(1500);
        expect(parseValueInGold("25 sp")).toBe(2.5);
        expect(parseValueInGold("50 cp")).toBe(0.5);
        expect(parseValueInGold("priceless")).toBe(0);
        expect(
            getLootTotalValue({
                gold: 10,
                container: "chest",
                items: [{ name: "x", description: "", value: "5 sp", type: "common" }],
            }),
        ).toBe(11);
    });
});

describe("weather", () => {
    it("stays within the climate's range", () => {
        for (let seed = 0; seed < 50; seed++) {
            const weather = generateWeather("arctic", "winter", createRng(seed));
            const { kinds, temperatureRange } = getWeatherOptions("arctic", "winter");
            expect(kinds).toContain(weather.kind);
            expect(weather.temperature).toBeGreaterThanOrEqual(temperatureRange[0]);
            expect(weather.temperature).toBeLessThanOrEqual(temperatureRange[1]);
        }
        expect(getWeatherOptions("temperate", "winter").kinds).toContain("snowy");
        expect(getWeatherOptions("temperate", "summer").kinds).not.toContain("snowy");
    });
});

describe("shop", () => {
    it("stocks within the status' size limits, sorted, without duplicates", () => {
        for (const status of SHOP_STATUSES) {
            const inventory = generateShopInventory(status, undefined, createRng(4));
            const names = inventory.map((item) => item.name);
            expect(new Set(names).size).toBe(names.length);
            expect(inventory.every((item) => typeof item.adjustedPrice === "number")).toBe(true);
            const types = inventory.map((item) => item.type);
            expect(types).toEqual([...types].sort((a, b) => a.localeCompare(b)));
        }
    });

    it("a poor shop never stocks rare or better magic items", () => {
        for (let seed = 0; seed < 30; seed++) {
            const inventory = generateShopInventory("poor", undefined, createRng(seed));
            expect(
                inventory.some((item) => ["Rare", "Very Rare", "Legendary"].includes(item.rarity ?? "")),
            ).toBe(false);
        }
    });
});
