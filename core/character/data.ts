// Character-creation data (classes, races, backgrounds, equipment, spell lists).
// Import this module only where it's needed: the JSON is ~50 KB.

import data from "../../data/enhanced-character.json";
import type { EnhancedCharacterData } from "./types";

export const ENHANCED_CHARACTER_DATA = data as unknown as EnhancedCharacterData;
