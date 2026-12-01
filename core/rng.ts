// Random number helpers shared by every generator.
//
// All generators take an `Rng` so results can be reproduced from a seed
// (e.g. CampaignManager stores the seed next to a generated NPC). When no
// rng is passed, `defaultRng` falls back to Math.random.

export type Rng = () => number; // returns a float in [0, 1)

export const defaultRng: Rng = () => Math.random();

/** Deterministic PRNG (mulberry32). Same seed -> same sequence. */
export function createRng(seed: number | string): Rng {
    let state = typeof seed === "number" ? seed >>> 0 : hashString(seed);
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** A random 32-bit seed, for callers that want to store and replay a roll. */
export function randomSeed(rng: Rng = defaultRng): number {
    return Math.floor(rng() * 4294967296);
}

function hashString(value: string): number {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

/** Picks one element. Throws on an empty array (always a data bug). */
export function pick<T>(items: readonly T[], rng: Rng = defaultRng): T {
    if (items.length === 0) throw new Error("pick() called with an empty array");
    return items[Math.floor(rng() * items.length)] as T;
}

/** Integer in [min, max], both inclusive. */
export function int(min: number, max: number, rng: Rng = defaultRng): number {
    return Math.floor(rng() * (max - min + 1)) + min;
}

/** True with the given probability (0..1). */
export function chance(probability: number, rng: Rng = defaultRng): boolean {
    return rng() < probability;
}

/** Up to `count` distinct elements, in random order. */
export function sample<T>(items: readonly T[], count: number, rng: Rng = defaultRng): T[] {
    const available = [...items];
    const result: T[] = [];
    while (result.length < count && available.length > 0) {
        const [item] = available.splice(Math.floor(rng() * available.length), 1);
        result.push(item as T);
    }
    return result;
}

/** Picks a key according to relative weights, e.g. { common: 3, rare: 1 }. */
export function weighted<K extends string>(weights: Record<K, number>, rng: Rng = defaultRng): K {
    const entries = Object.entries(weights) as [K, number][];
    const total = entries.reduce((sum, [, w]) => sum + w, 0);
    let roll = rng() * total;
    for (const [key, weight] of entries) {
        roll -= weight;
        if (roll < 0) return key;
    }
    const last = entries[entries.length - 1];
    if (!last) throw new Error("weighted() called with no weights");
    return last[0];
}
