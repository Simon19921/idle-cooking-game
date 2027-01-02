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
  tour: z.strictObject({ places: count, dishes: count, costPerPlace: above(1), secondPlaceCost: above(0), incomePerPlace: above(1), aheadAsked: z.number().min(0).lt(1), lapsToTest: count }),
}).refine((d) => d.tour.dishes <= d.stations.length, { path: ['tour', 'dishes'], message: 'is above the number of stations' });

const states = z.strictObject({ fresh: above(0), good: above(0), tired: above(0) });
const share = above(0).max(1);
/** Freshness, leftovers and the other small numbers of the kitchen. Amounts are portions; each dish makes one a second. */
export const kitchen = z.strictObject({
  handmade: above(0), // what a tap on the first dish sells, in portions
  nextStationAt: count, // the level that opens the next dish
  unsold: share, // the part of a dish that goes to storage, when another dish can use it
  used: share, // how much of it a dish takes back each second
  favoured: above(1), // how much more of it the favoured dish takes
  fridge: z.strictObject({ size: above(0), minutesPerState: above(0) }),
  freezer: z.strictObject({ size: above(0), slots: count }),
  sold: states,
  cooked: states,
  dry: z.array(id), // kept in the pantry, where they don't age
  leftovers: z.array(z.strictObject({ from: id, into: id })).min(1),
  meter: z.strictObject({ memoryMinutes: above(0), warmUp: above(0) }),
  herbs: z.strictObject({ compost: above(0), by: above(1), minutes: above(0) }),
  guest: z.strictObject({ everyMinutes: above(0), chance: share, tipSeconds: above(0) }),
}).refine((k) => new Set(k.leftovers.map((l) => l.from)).size === k.leftovers.length, { path: ['leftovers'], message: 'has the same "from" twice' });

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

/** The rules a place can have. A new one needs code in `rules`; a new place with one of them doesn't. */
export const RULES = ['rise', 'tide', 'frost', 'crowd', 'full-table'] as const;
const rule = z.enum(RULES);
export type Rule = (typeof RULES)[number];
export type RuleNumbers = { [R in Rule]: z.infer<(typeof ruleShapes)[R]> };
const ruleShapes = {
  // What the kitchen earns waits in the oven and comes out every `minutes`, `batch` times larger.
  rise: z.strictObject({ minutes: above(0), batch: z.number().min(1) }),
  // Food ages `ageing` times as fast; what sells fresh brings `fresh` times as much.
  tide: z.strictObject({ ageing: z.number().min(1), fresh: z.number().min(1) }),
  // Every leftover goes to a freezer `freezer` times as large; leftovers come back at `thaw` of their speed.
  frost: z.strictObject({ freezer: z.number().min(1), thaw: share }),
  // For `waveMinutes` of every `everyMinutes`, guests buy `wave` times as much; between waves less, so the average stays the same.
  crowd: z.strictObject({ everyMinutes: above(0), waveMinutes: above(0), wave: above(1) }),
  // Every dish earns `low` times as much, and `step` times more for each milestone that all the place's dishes have reached, up to `high`.
  'full-table': z.strictObject({ low: above(0), step: above(1), high: above(0) }),
};
/** What the numbers of each rule must say together, whether from the table or changed for a pair. */
export function ruleProblems(r: RuleNumbers): string[] {
  const problems: string[] = [];
  if (r.crowd.waveMinutes * r.crowd.wave >= r.crowd.everyMinutes) problems.push('crowd: the waves must leave guests between them, so waveMinutes x wave must stay under everyMinutes');
  if (r.crowd.waveMinutes >= r.crowd.everyMinutes) problems.push('crowd: waveMinutes must be under everyMinutes');
  if (r['full-table'].low > r['full-table'].high) problems.push('full-table: low must not be above high');
  return problems;
}
const pair = <R extends Rule>(r: R) => z.strictObject({ rule: z.literal(r), with: rule, numbers: ruleShapes[r].partial() });

/** The places of the tour, their rules and how the laps mix them (WO-20, docs/GAME-DESIGN.md#the-tour-the-loop-that-never-ends). */
export const places = z.strictObject({
  note: z.string(),
  places: list(z.strictObject({ id, rule: rule.nullable() })),
  rules: z.strictObject(ruleShapes),
  // When two rules together make a place impossible or trivial, other numbers for one of them, in that pair only.
  pairs: z.array(z.discriminatedUnion('rule', [pair('rise'), pair('tide'), pair('frost'), pair('crowd'), pair('full-table')])),
  laps: z.strictObject({ oneBorrowedFrom: z.int().min(2), twoBorrowedFrom: z.int().min(3), cycle: z.int().min(3) })
    .refine((l) => l.oneBorrowedFrom < l.twoBorrowedFrom && l.twoBorrowedFrom <= l.cycle, 'must go up: oneBorrowedFrom, twoBorrowedFrom, cycle'),
  postcards: z.strictObject({ giftSeconds: above(0) }),
  framed: z.strictObject({ slots: count, counts: above(1) }),
}).refine((p) => new Set(p.places.map((x) => x.rule).filter((r) => r !== null)).size === p.places.filter((x) => x.rule !== null).length, { path: ['places'], message: 'gives the same rule to two places' });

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

/** The shapes the app knows how to cut out of paper. `missing` is the marked placeholder of art still to draw, never an invented picture. A new one needs drawing code; a new dish doesn't. */
export const SHAPES = ['loaf', 'slice', 'board', 'pot', 'bowl', 'tray', 'dome', 'plate', 'missing'] as const;
const shape = z.enum(SHAPES);
const ms = z.int().min(1);
const ascending = (m: number[]) => m.every((v, i) => i === 0 || v > (m[i - 1] ?? v));

/** The living kitchen: what moves, how fast, and how much at once (WO-21, docs/GAME-DESIGN.md#a-living-kitchen). */
export const scene = z.strictObject({
  note: z.string(),
  // The design: each milestone of a step makes its movements faster, up to a limit, and never more.
  speed: z.strictObject({ perMilestone: above(1), max: above(1).max(1.8), stepMilestones: z.array(count).min(1).refine(ascending, 'must go up') }),
  // Past the top speed, efficiency shows as fuller trays and more hands.
  loads: z.array(z.strictObject({ fromMilestone: z.int().min(0), portions: count.max(5), hands: count.max(2) })).min(1)
    .refine((l) => l[0]?.fromMilestone === 0, 'must start at milestone 0')
    .refine((l) => ascending(l.map((x) => x.fromMilestone)), 'must go up'),
  pieces: z.strictObject({ max: count.max(150), light: count, slowFrameMs: above(0) }).refine((p) => p.light < p.max, { path: ['light'], message: 'must be under max' }),
  handOver: z.strictObject({ prep: ms, cook: ms, serve: ms, fridge: ms, colourMs: ms }),
  dishes: list(z.strictObject({ id, prep: shape, cook: shape, serve: shape, leftover: shape, colour: z.string().regex(/^#[0-9a-f]{6}$/, 'must be written like #c8642c') })),
  helping: list(z.strictObject({ id, ms })),
  reacting: list(z.strictObject({ id, on: z.enum(['milestone', 'new-dish']), ms, msPerCook: z.int().min(0) })),
  moments: z.strictObject({ everySeconds: above(0), chance: above(0).max(1), list: list(z.strictObject({ id, ms, idleOnly: z.boolean() })) }),
});

/** The pieces of the screen, in the order the first ten minutes show them. A new one needs screen code; a new condition doesn't. */
export const PIECES = ['ticket', 'upgrades', 'soup', 'line', 'roast', 'fridge', 'card', 'goals'] as const;

/** The first ten minutes: when each piece of the screen first shows (docs/GAME-DESIGN.md#the-first-ten-minutes). */
export const reveal = z.strictObject({
  note: z.string(),
  // How far from the design's time a piece may first show in the test that plays them: the larger of the two.
  tolerance: z.strictObject({ share: above(0).max(1), seconds: z.number().min(0) }),
  pieces: z.array(z.strictObject({
    id: z.enum(PIECES),
    designSeconds: z.number().min(0),
    // The dish this piece brings into the upgrade row.
    dish: id.optional(),
    // Only amounts that never go down within a place, so a piece never hides again.
    when: z.discriminatedUnion('kind', [
      z.strictObject({ kind: z.literal('start') }),
      z.strictObject({ kind: z.literal('earned'), coins: above(0) }),
      z.strictObject({ kind: z.literal('level'), station: id, level: count }),
      z.strictObject({ kind: z.literal('open'), station: id }),
      z.strictObject({ kind: z.literal('card'), card: id }),
    ]),
  }))
    .refine((rows) => rows.map((r) => r.id).join() === PIECES.join(), `must list every piece once, in this order: ${PIECES.join(', ')}`)
    .refine((rows) => ascending(rows.map((r) => r.designSeconds)), 'designSeconds must go up'),
});

const text = z.string().trim().min(1);
export const strings = z.record(z.string().regex(/^[a-z]+(\.[a-z0-9-]+)+$/, 'must be written like card.label-maker'), z.strictObject({ en: text, fr: text }));

export const tables = { stations, kitchen, steps, cards, events, strings, scene, reveal, places };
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
  const inKitchen = [...t.kitchen.dry, ...t.kitchen.leftovers.flatMap((l) => [l.from, l.into])];
  for (const s of new Set(inKitchen)) if (!dishes.has(s)) problems.push(`kitchen.json: there is no station "${s}"`);
  for (const d of t.scene.dishes) if (!dishes.has(d.id)) problems.push(`scene.json, ${d.id}: there is no station "${d.id}"`);
  // The first three dishes are the ones of the first ten minutes: they must move.
  for (const s of t.stations.stations.slice(0, 3)) if (!t.scene.dishes.some((d) => d.id === s.id)) problems.push(`scene.json, dishes: "${s.id}" has no movements`);
  for (const p of t.reveal.pieces) {
    const station = p.when.kind === 'level' || p.when.kind === 'open' ? p.when.station : undefined;
    for (const s of [station, p.dish]) if (s !== undefined && !dishes.has(s)) problems.push(`reveal.json, ${p.id}: there is no station "${s}"`);
    const w = p.when;
    if (w.kind === 'card' && !t.cards.some((c) => c.id === w.card)) problems.push(`reveal.json, ${p.id}: there is no card "${w.card}"`);
  }
  if (t.places.places.length !== t.stations.tour.places) problems.push(`places.json: lists ${t.places.places.length} places, and stations.json's tour has ${t.stations.tour.places}`);
  for (const p of t.places.pairs) if (p.with === p.rule) problems.push(`places.json, pairs: "${p.rule}" is paired with itself`);
  for (const p of [...ruleProblems(t.places.rules), ...t.places.pairs.flatMap((x) => ruleProblems({ ...t.places.rules, [x.rule]: { ...t.places.rules[x.rule], ...x.numbers } }).map((w) => `with ${x.with}, ${w}`))]) problems.push(`places.json, rules: ${p}`);
  const needed = [
    ...[...dishes].map((s) => `station.${s}`),
    ...t.steps.map((s) => `step.${s.id}`),
    ...t.cards.flatMap((c) => [`card.${c.id}`, `card.${c.id}.joke`, ...('what' in c.job ? [`cards.${c.job.what}`] : [])]),
    ...t.events.map((e) => `event.${e.id}`),
    ...t.places.places.map((p) => `place.${p.id}`),
    ...RULES.flatMap((r) => [`rule.${r}`, `rule.${r}.how`]),
    'scene.fridge',
    'scene.slowest',
    'setting.less-movement',
  ];
  for (const key of needed) if (!Object.hasOwn(t.strings, key)) problems.push(`strings.json, ${key}: is missing`);
  return problems;
}
