// Weather generator (moved out of app/tools/weather-generator/page.tsx).

import { defaultRng, int, pick, type Rng } from "../rng";

export type Climate = "temperate" | "tropical" | "arid" | "arctic";
export type Season = "spring" | "summer" | "autumn" | "winter";
export type WeatherKind = "clear" | "cloudy" | "rainy" | "stormy" | "snowy" | "windy";

export const CLIMATES: Climate[] = ["temperate", "tropical", "arid", "arctic"];
export const SEASONS: Season[] = ["spring", "summer", "autumn", "winter"];
export const WEATHER_LABELS: Record<WeatherKind, string> = {
    clear: "Clear",
    cloudy: "Cloudy",
    rainy: "Rainy",
    stormy: "Stormy",
    snowy: "Snowy",
    windy: "Windy",
};

export type Weather = {
    climate: Climate;
    season: Season;
    kind: WeatherKind;
    /** Degrees Celsius. */
    temperature: number;
};

/** The weather kinds and temperature range (°C) possible for a climate and season. */
export function getWeatherOptions(
    climate: Climate,
    season: Season,
): { kinds: WeatherKind[]; temperatureRange: [number, number] } {
    switch (climate) {
        case "temperate":
            if (season === "winter") {
                return { kinds: ["clear", "cloudy", "rainy", "windy", "snowy"], temperatureRange: [-5, 10] };
            }
            return {
                kinds: ["clear", "cloudy", "rainy", "windy"],
                temperatureRange: season === "summer" ? [15, 30] : [5, 20],
            };
        case "tropical":
            return { kinds: ["clear", "cloudy", "rainy", "stormy"], temperatureRange: [20, 35] };
        case "arid":
            return {
                kinds: ["clear", "windy"],
                temperatureRange: season === "summer" ? [30, 45] : [10, 25],
            };
        case "arctic":
            return {
                kinds: ["clear", "cloudy", "snowy", "windy"],
                temperatureRange: season === "summer" ? [-5, 10] : [-30, -10],
            };
    }
}

export function generateWeather(climate: Climate, season: Season, rng: Rng = defaultRng): Weather {
    const { kinds, temperatureRange } = getWeatherOptions(climate, season);
    return {
        climate,
        season,
        kind: pick(kinds, rng),
        temperature: int(temperatureRange[0], temperatureRange[1], rng),
    };
}
