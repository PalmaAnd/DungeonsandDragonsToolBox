// Tavern generator (moved out of app/tools/tavern-generator/page.tsx and lib/generator.ts).

import { defaultRng, int, pick, type Rng } from "../rng";

export type Tavern = {
    name: string;
    type: string;
    atmosphere: string;
    specialty: string;
    entertainment: string;
    patronCount: number;
    owner: string;
    location: string;
    reputation: string;
};

const TAVERN_PREFIXES = [
    "The Prancing",
    "The Green",
    "The Leaky",
    "The Rusty",
    "The Drunken",
    "The Salty",
    "The Winking",
    "The Eolian",
    "The Bannered",
    "The Sleeping",
];
const TAVERN_SUFFIXES = [
    "Pony",
    "Dragon",
    "Cauldron",
    "Nail",
    "Clam",
    "Sailor",
    "Skeever",
    "Eolian",
    "Mare",
    "Giant",
];
const OWNER_FIRST_NAMES = [
    "John",
    "Elena",
    "Gorim",
    "Lila",
    "Thorin",
    "Mira",
    "Borin",
    "Fiona",
    "Gareth",
    "Hilda",
];
const OWNER_EPITHETS = [
    "the Brave",
    "the Wise",
    "the Strong",
    "the Swift",
    "the Stout",
    "the Mysterious",
    "the Bold",
    "the Fair",
    "the Gallant",
    "the Hardy",
];
const ATMOSPHERES = [
    "Cozy",
    "Rowdy",
    "Mysterious",
    "Elegant",
    "Seedy",
    "Rustic",
    "Luxurious",
    "Haunted",
    "Festive",
    "Quiet",
];
const TAVERN_TYPES = ["Inn", "Pub", "Tavern", "Alehouse", "Brewery"];
const SPECIALTIES = [
    "Hearty stew",
    "Exotic ales",
    "Spiced wine",
    "Roasted meats",
    "Freshly baked pies",
    "Seafood platter",
    "Vegetarian feast",
    "Dragon pepper wings",
    "Dwarven ale",
    "Elven bread",
    "Mystery meat",
    "Goblin grog",
    "Phoenix feather soup",
    "Giant's brew",
];
const ENTERTAINMENTS = [
    "Live bard performances",
    "Dice games",
    "Arm wrestling contests",
    "Storytelling nights",
    "Magic shows",
    "Dancing",
    "Trivia contests",
    "Karaoke nights",
    "Poetry readings",
    "Puppet shows",
    "Juggling acts",
    "Fire breathing",
    "Sword swallowing",
    "Acrobatics",
];
const LOCATIONS = [
    "Near the city gate",
    "In the heart of the market",
    "By the river",
    "On the outskirts of town",
    "Next to the blacksmith",
    "Near the docks",
    "In the forest",
    "On a hilltop",
    "In a hidden alley",
    "Beside the castle",
];
const REPUTATIONS = [
    "Well-known for its hospitality",
    "Feared for its rowdy patrons",
    "Famous for its delicious food",
    "Renowned for its entertainment",
    "Infamous for its shady dealings",
    "Celebrated for its cleanliness",
    "Notorious for its brawls",
    "Loved for its friendly staff",
    "Hated for its high prices",
    "Admired for its unique decor",
];

export function generateTavernName(rng: Rng = defaultRng): string {
    return `${pick(TAVERN_PREFIXES, rng)} ${pick(TAVERN_SUFFIXES, rng)}`;
}

export function generateTavernOwnerName(rng: Rng = defaultRng): string {
    return `${pick(OWNER_FIRST_NAMES, rng)} ${pick(OWNER_EPITHETS, rng)}`;
}

export function generateTavern(rng: Rng = defaultRng): Tavern {
    return {
        name: generateTavernName(rng),
        type: pick(TAVERN_TYPES, rng),
        atmosphere: pick(ATMOSPHERES, rng),
        specialty: pick(SPECIALTIES, rng),
        entertainment: pick(ENTERTAINMENTS, rng),
        patronCount: int(10, 59, rng),
        owner: generateTavernOwnerName(rng),
        location: pick(LOCATIONS, rng),
        reputation: pick(REPUTATIONS, rng),
    };
}
