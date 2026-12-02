// D&D 5e rules tables (2014 rules, System Reference Document 5.1, CC-BY-4.0).
// Pure data and small helpers; no React, no I/O.

export const ABILITIES = ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"] as const;
export type AbilityName = (typeof ABILITIES)[number];

export const ABILITY_ABBREVIATIONS: Record<AbilityName, string> = {
    strength: "STR",
    dexterity: "DEX",
    constitution: "CON",
    intelligence: "INT",
    wisdom: "WIS",
    charisma: "CHA",
};

export const SKILLS = [
    { name: "Acrobatics", ability: "dexterity" },
    { name: "Animal Handling", ability: "wisdom" },
    { name: "Arcana", ability: "intelligence" },
    { name: "Athletics", ability: "strength" },
    { name: "Deception", ability: "charisma" },
    { name: "History", ability: "intelligence" },
    { name: "Insight", ability: "wisdom" },
    { name: "Intimidation", ability: "charisma" },
    { name: "Investigation", ability: "intelligence" },
    { name: "Medicine", ability: "wisdom" },
    { name: "Nature", ability: "intelligence" },
    { name: "Perception", ability: "wisdom" },
    { name: "Performance", ability: "charisma" },
    { name: "Persuasion", ability: "charisma" },
    { name: "Religion", ability: "intelligence" },
    { name: "Sleight of Hand", ability: "dexterity" },
    { name: "Stealth", ability: "dexterity" },
    { name: "Survival", ability: "wisdom" },
] as const satisfies readonly { name: string; ability: AbilityName }[];
export type SkillName = (typeof SKILLS)[number]["name"];

export function abilityModifier(score: number): number {
    return Math.floor((score - 10) / 2);
}

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 20;

const clampLevel = (level: number) => Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, Math.trunc(level) || 1));

export function proficiencyBonus(level: number): number {
    return Math.ceil(clampLevel(level) / 4) + 1;
}

/** XP needed to reach each level (index 0 = level 1). */
export const XP_THRESHOLDS = [
    0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000,
    225000, 265000, 305000, 355000,
] as const;

/** Highest level reached with this much XP. */
export function levelForXp(xp: number): number {
    let level = 1;
    XP_THRESHOLDS.forEach((threshold, index) => {
        if (xp >= threshold) level = index + 1;
    });
    return level;
}

export type CasterType = "full" | "half" | "pact" | "none";

export type ClassRules = {
    hitDie: number;
    savingThrows: [AbilityName, AbilityName];
    spellcastingAbility?: AbilityName;
    caster: CasterType;
    /** Cantrips known by level (index 0 = level 1); absent for non-casters. */
    cantrips?: readonly number[];
    /** Levels that grant an Ability Score Improvement. */
    asiLevels: readonly number[];
    /** Class feature names gained at each level (index 0 = level 1). */
    features: readonly (readonly string[])[];
};

const ASI = [4, 8, 12, 16, 19] as const;
const ASI_LABEL = "Ability Score Improvement";

/** Cantrip progression: n at 1st, +1 at 4th and 10th. */
const cantrips = (base: number) =>
    Array.from({ length: 20 }, (_, i) => base + (i + 1 >= 4 ? 1 : 0) + (i + 1 >= 10 ? 1 : 0));

/** Builds a 20-entry feature list from a sparse { level: features } map, adding ASIs. */
function features(map: Record<number, string[]>, asiLevels: readonly number[] = ASI): string[][] {
    return Array.from({ length: 20 }, (_, i) => {
        const level = i + 1;
        const list = [...(map[level] ?? [])];
        if (asiLevels.includes(level)) list.push(ASI_LABEL);
        return list;
    });
}

export const CLASS_RULES: Record<string, ClassRules> = {
    Barbarian: {
        hitDie: 12,
        savingThrows: ["strength", "constitution"],
        caster: "none",
        asiLevels: ASI,
        features: features({
            1: ["Rage", "Unarmored Defense"],
            2: ["Reckless Attack", "Danger Sense"],
            3: ["Primal Path"],
            5: ["Extra Attack", "Fast Movement"],
            6: ["Path feature"],
            7: ["Feral Instinct"],
            9: ["Brutal Critical (1 die)"],
            10: ["Path feature"],
            11: ["Relentless Rage"],
            13: ["Brutal Critical (2 dice)"],
            14: ["Path feature"],
            15: ["Persistent Rage"],
            17: ["Brutal Critical (3 dice)"],
            18: ["Indomitable Might"],
            20: ["Primal Champion"],
        }),
    },
    Bard: {
        hitDie: 8,
        savingThrows: ["dexterity", "charisma"],
        spellcastingAbility: "charisma",
        caster: "full",
        cantrips: cantrips(2),
        asiLevels: ASI,
        features: features({
            1: ["Spellcasting", "Bardic Inspiration (d6)"],
            2: ["Jack of All Trades", "Song of Rest (d6)"],
            3: ["Bard College", "Expertise"],
            5: ["Bardic Inspiration (d8)", "Font of Inspiration"],
            6: ["Countercharm", "Bard College feature"],
            9: ["Song of Rest (d8)"],
            10: ["Bardic Inspiration (d10)", "Expertise", "Magical Secrets"],
            13: ["Song of Rest (d10)"],
            14: ["Magical Secrets", "Bard College feature"],
            15: ["Bardic Inspiration (d12)"],
            17: ["Song of Rest (d12)"],
            18: ["Magical Secrets"],
            20: ["Superior Inspiration"],
        }),
    },
    Cleric: {
        hitDie: 8,
        savingThrows: ["wisdom", "charisma"],
        spellcastingAbility: "wisdom",
        caster: "full",
        cantrips: cantrips(3),
        asiLevels: ASI,
        features: features({
            1: ["Spellcasting", "Divine Domain"],
            2: ["Channel Divinity (1/rest)", "Divine Domain feature"],
            5: ["Destroy Undead (CR 1/2)"],
            6: ["Channel Divinity (2/rest)", "Divine Domain feature"],
            8: ["Destroy Undead (CR 1)", "Divine Domain feature"],
            10: ["Divine Intervention"],
            11: ["Destroy Undead (CR 2)"],
            14: ["Destroy Undead (CR 3)"],
            17: ["Destroy Undead (CR 4)", "Divine Domain feature"],
            18: ["Channel Divinity (3/rest)"],
            20: ["Divine Intervention improvement"],
        }),
    },
    Druid: {
        hitDie: 8,
        savingThrows: ["intelligence", "wisdom"],
        spellcastingAbility: "wisdom",
        caster: "full",
        cantrips: cantrips(2),
        asiLevels: ASI,
        features: features({
            1: ["Druidic", "Spellcasting"],
            2: ["Wild Shape", "Druid Circle"],
            4: ["Wild Shape improvement"],
            6: ["Druid Circle feature"],
            8: ["Wild Shape improvement"],
            10: ["Druid Circle feature"],
            14: ["Druid Circle feature"],
            18: ["Timeless Body", "Beast Spells"],
            20: ["Archdruid"],
        }),
    },
    Fighter: {
        hitDie: 10,
        savingThrows: ["strength", "constitution"],
        caster: "none",
        asiLevels: [4, 6, 8, 12, 14, 16, 19],
        features: features(
            {
                1: ["Fighting Style", "Second Wind"],
                2: ["Action Surge (one use)"],
                3: ["Martial Archetype"],
                5: ["Extra Attack"],
                7: ["Martial Archetype feature"],
                9: ["Indomitable (one use)"],
                10: ["Martial Archetype feature"],
                11: ["Extra Attack (2)"],
                13: ["Indomitable (two uses)"],
                15: ["Martial Archetype feature"],
                17: ["Action Surge (two uses)", "Indomitable (three uses)"],
                18: ["Martial Archetype feature"],
                20: ["Extra Attack (3)"],
            },
            [4, 6, 8, 12, 14, 16, 19],
        ),
    },
    Monk: {
        hitDie: 8,
        savingThrows: ["strength", "dexterity"],
        caster: "none",
        asiLevels: ASI,
        features: features({
            1: ["Unarmored Defense", "Martial Arts"],
            2: ["Ki", "Unarmored Movement"],
            3: ["Monastic Tradition", "Deflect Missiles"],
            4: ["Slow Fall"],
            5: ["Extra Attack", "Stunning Strike"],
            6: ["Ki-Empowered Strikes", "Monastic Tradition feature"],
            7: ["Evasion", "Stillness of Mind"],
            9: ["Unarmored Movement improvement"],
            10: ["Purity of Body"],
            11: ["Monastic Tradition feature"],
            13: ["Tongue of the Sun and Moon"],
            14: ["Diamond Soul"],
            15: ["Timeless Body"],
            17: ["Monastic Tradition feature"],
            18: ["Empty Body"],
            20: ["Perfect Self"],
        }),
    },
    Paladin: {
        hitDie: 10,
        savingThrows: ["wisdom", "charisma"],
        spellcastingAbility: "charisma",
        caster: "half",
        asiLevels: ASI,
        features: features({
            1: ["Divine Sense", "Lay on Hands"],
            2: ["Fighting Style", "Spellcasting", "Divine Smite"],
            3: ["Divine Health", "Sacred Oath"],
            5: ["Extra Attack"],
            6: ["Aura of Protection"],
            7: ["Sacred Oath feature"],
            10: ["Aura of Courage"],
            11: ["Improved Divine Smite"],
            14: ["Cleansing Touch"],
            15: ["Sacred Oath feature"],
            18: ["Aura improvements"],
            20: ["Sacred Oath feature"],
        }),
    },
    Ranger: {
        hitDie: 10,
        savingThrows: ["strength", "dexterity"],
        spellcastingAbility: "wisdom",
        caster: "half",
        asiLevels: ASI,
        features: features({
            1: ["Favored Enemy", "Natural Explorer"],
            2: ["Fighting Style", "Spellcasting"],
            3: ["Ranger Archetype", "Primeval Awareness"],
            5: ["Extra Attack"],
            6: ["Favored Enemy and Natural Explorer improvements"],
            7: ["Ranger Archetype feature"],
            8: ["Land's Stride"],
            10: ["Natural Explorer improvement", "Hide in Plain Sight"],
            11: ["Ranger Archetype feature"],
            14: ["Favored Enemy improvement", "Vanish"],
            15: ["Ranger Archetype feature"],
            18: ["Feral Senses"],
            20: ["Foe Slayer"],
        }),
    },
    Rogue: {
        hitDie: 8,
        savingThrows: ["dexterity", "intelligence"],
        caster: "none",
        asiLevels: [4, 8, 10, 12, 16, 19],
        features: features(
            {
                1: ["Expertise", "Sneak Attack", "Thieves' Cant"],
                2: ["Cunning Action"],
                3: ["Roguish Archetype"],
                5: ["Uncanny Dodge"],
                6: ["Expertise"],
                7: ["Evasion"],
                9: ["Roguish Archetype feature"],
                11: ["Reliable Talent"],
                13: ["Roguish Archetype feature"],
                14: ["Blindsense"],
                15: ["Slippery Mind"],
                17: ["Roguish Archetype feature"],
                18: ["Elusive"],
                20: ["Stroke of Luck"],
            },
            [4, 8, 10, 12, 16, 19],
        ),
    },
    Sorcerer: {
        hitDie: 6,
        savingThrows: ["constitution", "charisma"],
        spellcastingAbility: "charisma",
        caster: "full",
        cantrips: cantrips(4),
        asiLevels: ASI,
        features: features({
            1: ["Spellcasting", "Sorcerous Origin"],
            2: ["Font of Magic"],
            3: ["Metamagic"],
            6: ["Sorcerous Origin feature"],
            10: ["Metamagic"],
            14: ["Sorcerous Origin feature"],
            17: ["Metamagic"],
            18: ["Sorcerous Origin feature"],
            20: ["Sorcerous Restoration"],
        }),
    },
    Warlock: {
        hitDie: 8,
        savingThrows: ["wisdom", "charisma"],
        spellcastingAbility: "charisma",
        caster: "pact",
        cantrips: cantrips(2),
        asiLevels: ASI,
        features: features({
            1: ["Otherworldly Patron", "Pact Magic"],
            2: ["Eldritch Invocations"],
            3: ["Pact Boon"],
            6: ["Otherworldly Patron feature"],
            10: ["Otherworldly Patron feature"],
            11: ["Mystic Arcanum (6th level)"],
            13: ["Mystic Arcanum (7th level)"],
            14: ["Otherworldly Patron feature"],
            15: ["Mystic Arcanum (8th level)"],
            17: ["Mystic Arcanum (9th level)"],
            20: ["Eldritch Master"],
        }),
    },
    Wizard: {
        hitDie: 6,
        savingThrows: ["intelligence", "wisdom"],
        spellcastingAbility: "intelligence",
        caster: "full",
        cantrips: cantrips(3),
        asiLevels: ASI,
        features: features({
            1: ["Spellcasting", "Arcane Recovery"],
            2: ["Arcane Tradition"],
            6: ["Arcane Tradition feature"],
            10: ["Arcane Tradition feature"],
            14: ["Arcane Tradition feature"],
            18: ["Spell Mastery"],
            20: ["Signature Spells"],
        }),
    },
};

export const CLASS_NAMES = Object.keys(CLASS_RULES);

/** Spell slots per spell level (index 0 = 1st-level slots) for a full caster of each level. */
export const FULL_CASTER_SLOTS: readonly (readonly number[])[] = [
    [2],
    [3],
    [4, 2],
    [4, 3],
    [4, 3, 2],
    [4, 3, 3],
    [4, 3, 3, 1],
    [4, 3, 3, 2],
    [4, 3, 3, 3, 1],
    [4, 3, 3, 3, 2],
    [4, 3, 3, 3, 2, 1],
    [4, 3, 3, 3, 2, 1],
    [4, 3, 3, 3, 2, 1, 1],
    [4, 3, 3, 3, 2, 1, 1],
    [4, 3, 3, 3, 2, 1, 1, 1],
    [4, 3, 3, 3, 2, 1, 1, 1],
    [4, 3, 3, 3, 2, 1, 1, 1, 1],
    [4, 3, 3, 3, 3, 1, 1, 1, 1],
    [4, 3, 3, 3, 3, 2, 1, 1, 1],
    [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

/** Warlock Pact Magic: number of slots and their level, per warlock level. */
export function pactMagic(level: number): { slots: number; slotLevel: number } {
    const l = clampLevel(level);
    const slots = l === 1 ? 1 : l <= 10 ? 2 : l <= 16 ? 3 : 4;
    const slotLevel = Math.min(5, Math.ceil(l / 2));
    return { slots, slotLevel };
}

/**
 * Spell slots by spell level (index 0 = 1st level) for a single-class character.
 * Half casters (Paladin, Ranger) use the full-caster table at half their level,
 * rounded up, starting at 2nd level. Warlocks get all their pact slots at one level.
 */
export function spellSlotsFor(caster: CasterType, level: number): number[] {
    const l = clampLevel(level);
    switch (caster) {
        case "full":
            return [...(FULL_CASTER_SLOTS[l - 1] ?? [])];
        case "half":
            return l < 2 ? [] : [...(FULL_CASTER_SLOTS[Math.ceil(l / 2) - 1] ?? [])];
        case "pact": {
            const { slots, slotLevel } = pactMagic(l);
            return Array.from({ length: slotLevel }, (_, i) => (i === slotLevel - 1 ? slots : 0));
        }
        case "none":
            return [];
    }
}

/** Highest spell level a character can cast (0 if only cantrips or none). */
export function maxSpellLevel(caster: CasterType, level: number): number {
    return spellSlotsFor(caster, level).length;
}

export const CONDITIONS = [
    { name: "Blinded", text: "Can't see; fails sight checks. Attacks against it have advantage, its attacks have disadvantage." },
    { name: "Charmed", text: "Can't attack the charmer; the charmer has advantage on social checks against it." },
    { name: "Deafened", text: "Can't hear; fails hearing checks." },
    { name: "Exhaustion", text: "Cumulative levels 1–6: disadvantage on checks, half speed, disadvantage on attacks and saves, half HP max, speed 0, death." },
    { name: "Frightened", text: "Disadvantage on checks and attacks while the source is in sight; can't move closer to it." },
    { name: "Grappled", text: "Speed 0. Ends if the grappler is incapacitated or it is moved away." },
    { name: "Incapacitated", text: "Can't take actions or reactions." },
    { name: "Invisible", text: "Can't be seen without magic. Its attacks have advantage, attacks against it have disadvantage." },
    { name: "Paralyzed", text: "Incapacitated, can't move or speak. Fails Str/Dex saves. Attacks have advantage; hits within 5 ft are critical." },
    { name: "Petrified", text: "Turned to stone; incapacitated, resistant to all damage, immune to poison and disease." },
    { name: "Poisoned", text: "Disadvantage on attack rolls and ability checks." },
    { name: "Prone", text: "Can only crawl. Disadvantage on attacks; melee attacks against it have advantage, ranged have disadvantage." },
    { name: "Restrained", text: "Speed 0. Attacks against it have advantage, its attacks and Dex saves have disadvantage." },
    { name: "Stunned", text: "Incapacitated, can't move, speaks falteringly. Fails Str/Dex saves; attacks against it have advantage." },
    { name: "Unconscious", text: "Incapacitated, prone, drops what it holds. Fails Str/Dex saves; hits within 5 ft are critical." },
] as const;

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8] as const;
export const POINT_BUY_BUDGET = 27;
/** Point cost of a score (8–15) when using point buy. */
export const POINT_BUY_COST: Record<number, number> = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

/** Average hit points gained per level after 1st (rounded up, per the SRD). */
export function averageHitDie(hitDie: number): number {
    return Math.floor(hitDie / 2) + 1;
}

export type ArmorRules = {
    name: string;
    category: "light" | "medium" | "heavy";
    /** Base AC. */
    base: number;
    /** Max Dex bonus added (null = unlimited, 0 = none). */
    dexCap: number | null;
    stealthDisadvantage: boolean;
    /** Minimum Strength to avoid a speed penalty. */
    strength?: number;
};

/** SRD armor table. A shield adds +2 AC on top. */
export const ARMOR: readonly ArmorRules[] = [
    { name: "Padded", category: "light", base: 11, dexCap: null, stealthDisadvantage: true },
    { name: "Leather", category: "light", base: 11, dexCap: null, stealthDisadvantage: false },
    { name: "Studded leather", category: "light", base: 12, dexCap: null, stealthDisadvantage: false },
    { name: "Hide", category: "medium", base: 12, dexCap: 2, stealthDisadvantage: false },
    { name: "Chain shirt", category: "medium", base: 13, dexCap: 2, stealthDisadvantage: false },
    { name: "Scale mail", category: "medium", base: 14, dexCap: 2, stealthDisadvantage: true },
    { name: "Breastplate", category: "medium", base: 14, dexCap: 2, stealthDisadvantage: false },
    { name: "Half plate", category: "medium", base: 15, dexCap: 2, stealthDisadvantage: true },
    { name: "Ring mail", category: "heavy", base: 14, dexCap: 0, stealthDisadvantage: true },
    { name: "Chain mail", category: "heavy", base: 16, dexCap: 0, stealthDisadvantage: true, strength: 13 },
    { name: "Splint", category: "heavy", base: 17, dexCap: 0, stealthDisadvantage: true, strength: 15 },
    { name: "Plate", category: "heavy", base: 18, dexCap: 0, stealthDisadvantage: true, strength: 15 },
];
export const SHIELD_AC_BONUS = 2;
