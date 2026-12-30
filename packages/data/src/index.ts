// The tables of the game, read-only. `npm run check` holds them to schema.ts, so they are used here without checking again.
import cardsTable from './tables/cards.json' with { type: 'json' };
import eventsTable from './tables/events.json' with { type: 'json' };
import kitchenTable from './tables/kitchen.json' with { type: 'json' };
import placesTable from './tables/places.json' with { type: 'json' };
import revealTable from './tables/reveal.json' with { type: 'json' };
import sceneTable from './tables/scene.json' with { type: 'json' };
import stationsTable from './tables/stations.json' with { type: 'json' };
import stepsTable from './tables/steps.json' with { type: 'json' };
import stringsTable from './tables/strings.json' with { type: 'json' };
import type { Tables } from './schema.ts';

export type { Rule, RuleNumbers } from './schema.ts';
export { RULES } from './schema.ts';

type Fixed<T> = T extends object ? { readonly [K in keyof T]: Fixed<T[K]> } : T;
export type Data = Fixed<Tables> & {
  /** Goes up when a table changes in a way that a report or a saved game should know. */
  readonly version: number;
};
export type Language = keyof Tables['strings'][string];

function freeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export const data = freeze({ version: 1, stations: stationsTable, kitchen: kitchenTable, steps: stepsTable, cards: cardsTable, events: eventsTable, strings: stringsTable, scene: sceneTable, reveal: revealTable, places: placesTable }) as Data;
