// Public API of the framework-free Toolbox core.
//
// Everything under core/ must stay free of React/Next imports and use only
// relative imports, so other apps (e.g. CampaignManager, which includes this
// repo as a git submodule) can import it directly.

export const CORE_VERSION = "1.2.0";

export * from "./rng";
export * from "./dice";
export * from "./generators/npc";
export * from "./generators/loot";
export * from "./generators/backstory";
export * from "./generators/tavern";
export * from "./generators/weather";
export * from "./generators/shop";
export * from "./compendium/monsters";
export * from "./compendium/spells";
export * from "./compendium/items";
export * from "./character/types";
export * from "./character/calculations";
export * from "./character/rules";
export * from "./encounter";
