// Character backstory generator (moved out of components/backstory-generator.tsx).

import backstoryData from "../../data/backstory-generator.json";
import { defaultRng, pick, type Rng } from "../rng";

export type BackstoryData = typeof backstoryData;

export type Backstory = {
    origin: { text: string; hooks: string[] };
    motivation: { text: string; complications: string[] };
    event: { text: string; consequences: string[] };
    connection: { text: string; details: string[] };
};

export function generateBackstory(
    rng: Rng = defaultRng,
    data: BackstoryData = backstoryData,
): Backstory {
    return {
        origin: pick(data.origins, rng),
        motivation: pick(data.motivations, rng),
        event: pick(data.events, rng),
        connection: pick(data.connections, rng),
    };
}
