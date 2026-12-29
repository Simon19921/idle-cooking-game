// What each table must look like. Only the checks use it (`@leftover-lane/data/schema`), so the app doesn't carry it.
import { z } from 'zod';

const id = z.string().regex(/^[a-z][a-z0-9-]*$/, 'must be written like label-maker');
const above = (least: number) => z.number().gt(least);
const count = z.int().min(1);

/** Refuses the same id twice. */
const list = <T extends z.ZodObject<{ id: typeof id }>>(row: T) =>
  z.array(row).min(1).superRefine((rows, ctx) => {
    const seen = new Set<string>();
    (rows as { id: string }[]).forEach((r, i) => {
      if (seen.has(r.id)) ctx.addIssue({ code: 'custom', path: [i, 'id'], message: `"${r.id}" is used twice` });
      seen.add(r.id);
    });
  });

export const stations = z.strictObject({
  note: z.string(),
  stations: list(z.strictObject({ id, cost: above(0), growth: above(1), income: above(0) })),
  milestones: z.array(count).min(1).refine((m) => m.every((v, i) => i === 0 || v > (m[i - 1] ?? v)), 'must go up'),
  milestoneMultiplier: above(1),
  // The design: the meter never goes under x1 and stops at its maximum.
  wasteMeter: z.strictObject({ passive: z.number().min(1), engaged: z.number(), max: z.number() }).refine((w) => w.passive <= w.engaged && w.engaged <= w.max, 'must go up: passive, engaged, max'),
  offlineCapHours: above(0),
  stars: z.strictObject({ scale: above(0), lifetimeAtScale: above(0), bonusPerStar: above(0) }),
  tour: z.strictObject({ places: count, dishes: count, costPerPlace: above(1), secondPlaceCost: above(0), lapsToTest: count }),
}).refine((d) => d.tour.dishes <= d.stations.length, { path: ['tour', 'dishes'], message: 'is above the number of stations' });

export const steps = list(z.strictObject({ id, cost: above(0), growth: above(1), speedPerLevel: above(1) }));

export const cards = list(z.strictObject({
  id,
  cost: z.strictObject({ coins: z.number().min(0), compost: z.number().min(0) }),
  job: z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('multiply'), target: id, by: above(1) }),
    z.strictObject({ kind: z.literal('automate'), what: id }),
    z.strictObject({ kind: z.literal('open'), what: id }),
    z.strictObject({ kind: z.literal('story') }),
  ]),
}));

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** A day of every year, so never February 29. */
const day = z.string().refine((s) => {
  const [, month, date] = /^(\d\d)-(\d\d)$/.exec(s) ?? [];
  return month !== undefined && Number(date) >= 1 && Number(date) <= (MONTH_DAYS[Number(month) - 1] ?? 0);
}, 'must be a day like 03-31');

export const events = z.array(z.discriminatedUnion('kind', [
  z.strictObject({ id, kind: z.literal('weekend'), station: id, by: above(1) }),
  z.strictObject({ id, kind: z.literal('kitchen'), from: day, days: count.max(14) }),
  z.strictObject({ id, kind: z.literal('season'), from: day, days: count.max(60) }),
])).refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length, 'has the same id twice');

const text = z.string().trim().min(1);
export const strings = z.record(z.string().regex(/^[a-z]+(\.[a-z0-9-]+)+$/, 'must be written like card.label-maker'), z.strictObject({ en: text, fr: text }));

export const tables = { stations, steps, cards, events, strings };
export type Tables = { [K in keyof typeof tables]: z.infer<(typeof tables)[K]> };

/** Everything wrong in the tables, in words: each one alone, then what they say about each other. */
export function tableProblems(raw: Record<keyof Tables, unknown>): string[] {
  const problems: string[] = [];
  const good: Partial<Record<keyof Tables, unknown>> = {};
  for (const name of Object.keys(tables) as (keyof Tables)[]) {
    const read = tables[name].safeParse(raw[name]);
    if (read.success) good[name] = read.data;
    else for (const i of read.error.issues) problems.push(`${name}.json, ${i.path.join('.') || 'the whole file'}: ${i.message}`);
  }
  if (problems.length > 0) return problems;

  const t = good as Tables;
  const dishes = new Set(t.stations.stations.map((s) => s.id));
  for (const c of t.cards) if (c.job.kind === 'multiply' && !dishes.has(c.job.target)) problems.push(`cards.json, ${c.id}: there is no station "${c.job.target}"`);
  for (const e of t.events) if (e.kind === 'weekend' && !dishes.has(e.station)) problems.push(`events.json, ${e.id}: there is no station "${e.station}"`);
  const needed = [
    ...[...dishes].map((s) => `station.${s}`),
    ...t.steps.map((s) => `step.${s.id}`),
    ...t.cards.flatMap((c) => [`card.${c.id}`, `card.${c.id}.joke`]),
    ...t.events.map((e) => `event.${e.id}`),
  ];
  for (const key of needed) if (!Object.hasOwn(t.strings, key)) problems.push(`strings.json, ${key}: is missing`);
  return problems;
}
