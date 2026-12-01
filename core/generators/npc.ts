// NPC generator (moved out of components/npc-generator.tsx).

import npcData from "../../data/npc-generator.json";
import { defaultRng, pick, type Rng } from "../rng";

export type NpcData = typeof npcData;

export type Npc = {
    name: string;
    race: { name: string; description: string; traits: string[] };
    class: { name: string; description: string; skills: string[] };
    alignment: { name: string; description: string };
    trait: string;
    quirk: string;
    occupation: string;
    goal: string;
    appearance: string;
    personality: string;
};

const HEIGHTS = ["short", "average height", "tall", "very tall"];
const BUILDS = ["slender", "athletic", "stocky", "muscular", "plump"];
const HAIR_COLORS = ["black", "brown", "blonde", "red", "gray", "white"];
const HAIR_STYLES = ["long", "short", "curly", "straight", "wavy", "bald"];
const EYE_COLORS = ["brown", "blue", "green", "gray", "amber", "hazel"];
const SKIN_TONES = ["fair", "tan", "olive", "brown", "dark"];
const DISTINGUISHING_FEATURES = [
    "a scar on their face",
    "a tattoo",
    "an unusual eye color",
    "a birthmark",
    "missing teeth",
    "callused hands",
    "jewelry",
    "unusual clothing",
    "a distinctive voice",
];
const SPEECH_PATTERNS = [
    "speaks quickly",
    "speaks slowly and deliberately",
    "has a distinctive accent",
    "uses complex vocabulary",
    "speaks simply and directly",
    "often interrupts others",
    "rarely speaks unless necessary",
];

export function generateNpcAppearance(race: string, rng: Rng = defaultRng): string {
    return `A ${pick(HEIGHTS, rng)}, ${pick(BUILDS, rng)} ${race} with ${pick(
        HAIR_STYLES,
        rng,
    )} ${pick(HAIR_COLORS, rng)} hair, ${pick(EYE_COLORS, rng)} eyes, and ${pick(
        SKIN_TONES,
        rng,
    )} skin. They have ${pick(DISTINGUISHING_FEATURES, rng)}.`;
}

export function generateNpcPersonality(trait: string, quirk: string, rng: Rng = defaultRng): string {
    return `${trait} in nature and ${pick(SPEECH_PATTERNS, rng)}. ${quirk}.`;
}

export function generateNpcName(rng: Rng = defaultRng, data: NpcData = npcData): string {
    return pick(data.namePrefixes, rng) + pick(data.nameSuffixes, rng);
}

export function generateNpc(rng: Rng = defaultRng, data: NpcData = npcData): Npc {
    const race = pick(data.races, rng);
    const charClass = pick(data.classes, rng);
    const alignment = pick(data.alignments, rng);
    const trait = pick(data.traits, rng);
    const quirk = pick(data.quirks, rng);
    const occupation = pick(data.occupations, rng);
    const goal = pick(data.goals, rng);
    const name = generateNpcName(rng, data);

    return {
        name,
        race,
        class: charClass,
        alignment,
        trait,
        quirk,
        occupation,
        goal,
        appearance: generateNpcAppearance(race.name, rng),
        personality: generateNpcPersonality(trait, quirk, rng),
    };
}
