import { data } from '@leftover-lane/data';
import { mul, num, pow } from '@leftover-lane/num';
import { apply, away, MAX_LEVEL as RULES_MAX_LEVEL, newGame, step } from '@leftover-lane/rules';
import { FakeStorage, type TimeMark as ClockMark, throwingFiles } from '@leftover-lane/services';
import { expect, expectTypeOf, test } from 'vitest';
import { LONGEST } from './code.ts';
import { checksum, MAX_LEVEL, MOST_PLACES, MOST_STOCK } from './format.ts';
import { decode, encode, type Files, fromCode, openStore, type Saved, type TimeMark, toCode } from './index.ts';

const time = (change: Partial<TimeMark> = {}): TimeMark => ({ highestTimeSeen: 5, uptime: 4, boots: 2, server: null, held: 0, heldSince: null, paidSinceHeld: 0, ...change });
const saved = (ticks = 0, at: Partial<TimeMark> = {}): Saved => ({ state: { ...newGame(data, 9), ticks }, createdAt: 1, savedAt: 5, time: time(at) });
const played = step(apply({ ...newGame(data, 9), coins: num(1e6) }, { type: 'buy station', id: 'toast', amount: 10 }, data).state, 500, data);
const sample = encode({ ...saved(), state: played });
type Loose = Record<string, unknown>;
/** A saved text with something changed in it, and the right checksum again. */
function changed(change: (file: { format: number; body: Loose & { state: Loose } }) => void, text = encode(saved())) {
  const file = JSON.parse(text);
  change(file);
  return JSON.stringify({ ...file, check: checksum(JSON.stringify([file.format, file.body])) });
}

/** Files in memory, that can stop at a given write as if the phone was switched off. */
function memory(start: Record<string, string> = {}) {
  const all = new Map(Object.entries(start));
  let cutAt = -1;
  let calls = 0;
  const maybeCut = (half?: () => void) => {
    if (++calls === cutAt) {
      half?.();
      throw new Error('switched off');
    }
  };
  const files: Files = {
    list: async () => [...all.keys()],
    read: async (n) => all.get(n) ?? Promise.reject(new Error(`no ${n}`)),
    write: async (n, t) => {
      maybeCut(() => all.set(n, t.slice(0, t.length / 2)));
      all.set(n, t);
    },
    rename: async (a, b) => {
      maybeCut();
      all.set(b, all.get(a)!);
      all.delete(a);
    },
    remove: async (n) => {
      maybeCut();
      all.delete(n);
    },
  };
  return { all, files, cut: (n: number) => ((cutAt = n), (calls = 0)) };
}
const ticksOf = async (files: Files) => {
  const l = await openStore(files).load();
  return l.kind === 'ok' ? l.saved.state.ticks : l.kind;
};
async function withSaves(count: number) {
  const m = memory();
  const store = openStore(m.files);
  await store.load();
  for (let i = 1; i <= count; i++) expect(await store.save(saved(i))).toEqual({ ok: true });
  return { ...m, store };
}

test('what is saved comes back exactly, very large numbers too', () => {
  const state = {
    ...newGame(data, 4), coins: mul(pow(10, 4000), 3), earned: pow(10, 5000), stars: num(12.5), stock: { roast: { fresh: 0.1, good: 1 / 3, tired: 7 } }, herbs: { station: 'soup', ticks: 4 },
    // A game far into the tour (WO-20).
    place: 9_999, framed: ['sharper-knives'], postcardDay: 412, oven: mul(pow(10, 3000), 7), ovenBell: 55,
  };
  const all = { ...saved(), state, time: time({ uptime: 1234.5, boots: null, server: { time: 1_800_000_000_000, uptime: 99.25 }, held: 3_600_000, heldSince: 7, paidSinceHeld: 60_000 }) };
  expect(decode(encode(all))).toEqual({ kind: 'ok', saved: all });
  expect(fromCode(toCode(all))).toEqual({ kind: 'ok', saved: all });
});

test('fields that this version does not know are kept', () => {
  const text = changed((f) => {
    f.body.settings = { sound: true };
    f.body.state.spice = 12;
    f.body.state.meter = { used: 1, wasted: 2, best: 3 };
  });
  const read = decode(text);
  if (read.kind !== 'ok') throw new Error(read.kind);
  const later = JSON.parse(encode({ ...read.saved, state: step(read.saved.state, 50, data), savedAt: 9 }));
  expect(later.body).toMatchObject({ settings: { sound: true }, savedAt: 9, state: { spice: 12, meter: { best: 3 }, ticks: 50 } });
});

test('any character changed or cut is seen, the format number too', () => {
  for (let i = 0; i < sample.length; i++) {
    expect(decode(sample.slice(0, i)).kind).toBe('broken');
    expect(decode(`${sample.slice(0, i)}~${sample.slice(i + 1)}`).kind).toBe('broken');
  }
  // A damaged format number is a damaged copy, not a game of a newer version.
  for (let digit = 0; digit <= 9; digit++) if (digit !== 1) expect(decode(sample.replace('{"format":1,', `{"format":${digit},`)).kind).toBe('broken');
});

test.each<[string, (state: Loose) => void]>([
  ['no coins', (s) => delete s.coins],
  ['coins that are no number', (s) => (s.coins = 'NaN')],
  ['coins under zero', (s) => (s.coins = '-5')],
  ['a level that is no number', (s) => (s.stations = { toast: '5' })],
  ['a dish above the highest level', (s) => (s.stations = { soup: MAX_LEVEL + 1 })],
  ['a step above the highest level', (s) => (s.steps = { cook: 1e308 })],
  ['compost at the end of numbers', (s) => (s.compost = 1e308)],
  ['a fridge fuller than any kitchen', (s) => (s.stock = { soup: { fresh: 0, good: MOST_STOCK, tired: 1 } })],
  ['a meter at the end of numbers', (s) => (s.meter = { used: 1e308, wasted: 0 })],
  ['cards that are no list', (s) => (s.cards = {})],
  ['stock without its states', (s) => (s.stock = { roast: { fresh: 1 } })],
  ['a fridge that never rings', (s) => (s.fridgeBell = 0)],
  ['no place of the tour', (s) => delete s.place],
  ['a place that is no whole number', (s) => (s.place = 2.5)],
  ['a place past any game', (s) => (s.place = MOST_PLACES + 1)],
  ['framed cards that are no list', (s) => (s.framed = 'label-maker')],
  ['a postcard day under zero', (s) => (s.postcardDay = -1)],
  ['an oven that is no number', (s) => (s.oven = 'hot')],
  ['an oven that never rings', (s) => (s.ovenBell = 0)],
])('a game with %s is refused even with a good checksum', (_, spoil) => {
  expect(decode(changed((f) => spoil(f.body.state))).kind).toBe('broken');
});

test.each<[string, (body: Loose & { time?: Loose }) => void]>([
  ['no time', (b) => delete b.time],
  ['no highest time seen', (b) => delete b.time!.highestTimeSeen],
  ['held time that is no number', (b) => (b.time!.held = 'abc')],
  ['held time under zero', (b) => (b.time!.held = -1)],
  ['a start-up clock under zero', (b) => (b.time!.uptime = -1)],
  ['a boot count that is no whole number', (b) => (b.time!.boots = 1.5)],
  ['a server time without its start-up clock', (b) => (b.time!.server = { time: 5 })],
  ['a server time that is no number', (b) => (b.time!.server = { time: '5', uptime: 1 })],
  ['a start of held time that is no number', (b) => (b.time!.heldSince = 'yesterday')],
  ['no time paid since the hold', (b) => delete b.time!.paidSinceHeld],
])('a game with %s is refused even with a good checksum', (_, spoil) => {
  expect(decode(changed((f) => spoil(f.body))).kind).toBe('broken');
});

test('what is saved of time is the mark the clock keeps', () => {
  // save may not use services (architecture, section 3): it keeps its own copy of the type, and this keeps the two the same.
  expectTypeOf<TimeMark>().toEqualTypeOf<ClockMark>();
  expectTypeOf<Saved['time']>().toEqualTypeOf<ClockMark>();
});

test('held away time comes back after a restart, and from an older copy when the newest is broken', async () => {
  const { all, files, store } = await withSaves(1);
  const away = { boots: 3, held: 7_200_000, heldSince: 1000, paidSinceHeld: 60_000, server: { time: 900, uptime: 10 } };
  expect(await store.save(saved(2, away))).toEqual({ ok: true });
  expect(await openStore(files).load()).toMatchObject({ kind: 'ok', lost: 0, saved: { time: away } });
  expect(await store.save(saved(3))).toEqual({ ok: true });
  all.set('save-00000003.json', all.get('save-00000003.json')!.slice(0, 60));
  expect(await openStore(files).load()).toMatchObject({ kind: 'ok', lost: 1, saved: { state: { ticks: 2 }, time: away } });
});

test('the highest level is the same for the rules and the saves, and such a game plays', () => {
  expect(MAX_LEVEL).toBe(RULES_MAX_LEVEL);
  const top = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, MAX_LEVEL]));
  const state = { ...newGame(data, 1), stations: top(data.stations.stations.map((s) => s.id)), steps: top(data.steps.map((s) => s.id)) };
  const read = fromCode(toCode({ ...saved(), state }));
  if (read.kind !== 'ok') throw new Error(read.kind);
  expect(away(step(read.saved.state, 100, data), 3600_000, data).ticks).toBe(100);
});

test('a game at the edge of every amount plays on and is saved again', () => {
  expect(Math.max(data.kitchen.fridge.size, data.kitchen.freezer.size)).toBeLessThan(MOST_STOCK);
  const third = MOST_STOCK / 3;
  const stations = Object.fromEntries(data.stations.stations.map((s) => [s.id, MAX_LEVEL]));
  const stock = Object.fromEntries(Object.keys(stations).map((id) => [id, { fresh: third, good: third, tired: third }]));
  const state = { ...newGame(data, 1), stations, stock, compost: 1e300, meter: { used: 1e300, wasted: 1e300 } };
  const read = fromCode(toCode({ ...saved(), state }));
  if (read.kind !== 'ok') throw new Error(read.kind);
  const later = step(away(read.saved.state, 4 * 3600_000, data), 10 * 60 * 10, data);
  expect(decode(encode({ ...read.saved, state: later })).kind).toBe('ok');
});

test('the outside of a saved text is the one that every version reads', () => {
  // It never changes: an older game tests the checksum, over the format number and the body, before the format, and would take a new outside for damage.
  const file = JSON.parse(sample);
  expect(Object.keys(file)).toEqual(['format', 'check', 'body']);
  expect(file.check).toBe(checksum(JSON.stringify([file.format, file.body])));
  expect(file.check).toMatch(/^[0-9a-f]{8}$/);
});

test('an old format goes through every migration, in order', () => {
  const old = changed((f) => {
    f.format = 1;
    f.body.state.compost = 4;
  });
  const add = (by: number) => (b: Loose) => ({ ...b, state: { ...(b.state as Loose), compost: ((b.state as Loose).compost as number) * 10 + by } });
  const read = decode(old, { format: 3, migrations: { 1: add(1), 2: add(2) } });
  expect(read.kind === 'ok' && read.saved.state.compost).toBe(412);
  expect(decode(old, { format: 3, migrations: { 2: add(2) } })).toMatchObject({ kind: 'broken', why: 'nothing opens format 1' });
});

test('three copies are kept, and the newest one is opened', async () => {
  const { all, files } = await withSaves(5);
  expect([...all.keys()].sort()).toEqual(['save-00000003.json', 'save-00000004.json', 'save-00000005.json']);
  expect(await ticksOf(files)).toBe(5);
});

test('switched off at any moment of a save, the last good copy is there', async () => {
  for (let moment = 1; moment <= 3; moment++) {
    const { files, store, cut } = await withSaves(4);
    cut(moment);
    await store.save(saved(5));
    cut(-1);
    expect(await ticksOf(files), `moment ${moment}`).toBe(moment < 3 ? 4 : 5);
    // And the next start can save again.
    const again = openStore(files);
    await again.load();
    expect(await again.save(saved(6))).toEqual({ ok: true });
    expect(await ticksOf(files)).toBe(6);
  }
});

test('a broken newest copy falls back to the one before, and is not written over', async () => {
  const { all, files } = await withSaves(3);
  all.set('save-00000003.json', all.get('save-00000003.json')!.slice(0, 50));
  const store = openStore(files);
  expect(await store.load()).toMatchObject({ kind: 'ok', lost: 1, saved: { state: { ticks: 2 } } });
  await store.save(saved(7));
  expect(all.get('save-00000003.json')).toHaveLength(50);
  // Broken ones don't count: the good copies 1 and 2 stay.
  expect([...all.keys()]).toEqual(expect.arrayContaining(['save-00000001.json', 'save-00000002.json', 'save-00000004.json']));
});

const formatTo = (text: string, to: number) => text.replace('{"format":1,', `{"format":${to},`);

test.each([3, 5, 9])('a format number damaged to %i in the oldest copy does not stop the game', async (to) => {
  const { all, files } = await withSaves(3);
  const damaged = formatTo(all.get('save-00000001.json')!, to);
  all.set('save-00000001.json', damaged);
  const store = openStore(files);
  expect(await store.load()).toMatchObject({ kind: 'ok', lost: 0, saved: { state: { ticks: 3 } } });
  expect(await store.save(saved(4))).toEqual({ ok: true });
  expect(await ticksOf(files)).toBe(4);
  expect(all.get('save-00000001.json')).toBe(damaged);
});

test.each([3, 5, 9])('a format number damaged to %i in the newest copy falls back to the one before', async (to) => {
  const { all, files } = await withSaves(3);
  const damaged = formatTo(all.get('save-00000003.json')!, to);
  all.set('save-00000003.json', damaged);
  const store = openStore(files);
  expect(await store.load()).toMatchObject({ kind: 'ok', lost: 1, saved: { state: { ticks: 2 } } });
  expect(await store.save(saved(4))).toEqual({ ok: true });
  expect(await ticksOf(files)).toBe(4);
  expect(all.get('save-00000003.json')).toBe(damaged);
});

test('an older copy of a newer format does not hide a newer copy, and is never removed', async () => {
  const { all, files } = await withSaves(3);
  const newer = changed((f) => (f.format = 2));
  all.set('save-00000001.json', newer);
  const store = openStore(files);
  expect(await store.load()).toMatchObject({ kind: 'ok', lost: 0, saved: { state: { ticks: 3 } } });
  for (let i = 4; i <= 9; i++) expect(await store.save(saved(i))).toEqual({ ok: true });
  expect(await ticksOf(files)).toBe(9);
  expect(all.get('save-00000001.json')).toBe(newer);
});

test('a game of a newer version is never written over', async () => {
  const { all, files } = await withSaves(2);
  all.set('save-00000003.json', changed((f) => (f.format = 2)));
  const before = new Map(all);
  const store = openStore(files);
  expect(await store.load()).toEqual({ kind: 'newer', format: 2 });
  expect(await store.save(saved(9))).toMatchObject({ ok: false, why: 'newer' });
  expect(all).toEqual(before);
});

test('nothing is saved before looking for an earlier game, and an unreadable one is said', async () => {
  const m = memory({ 'save-00000001.json': 'x', 'photo.png': '' });
  const store = openStore(m.files);
  expect(await store.save(saved())).toMatchObject({ ok: false, why: 'not loaded' });
  expect(await store.load()).toMatchObject({ kind: 'broken' });
  expect(await openStore(memory().files).load()).toEqual({ kind: 'none' });
});

test('after copies that can not be read, nothing is saved until the player starts again, and they stay', async () => {
  const m = memory({ 'save-00000001.json': 'x' });
  const store = openStore(m.files);
  expect(await store.load()).toMatchObject({ kind: 'broken' });
  expect(await store.save(saved())).toMatchObject({ ok: false, why: 'broken' });
  expect(await store.startAgain()).toBe('started');
  for (let i = 1; i <= 5; i++) expect(await store.save(saved(i))).toEqual({ ok: true });
  expect(m.all.get('kept-save-00000001.json')).toBe('x');
  expect(await ticksOf(m.files)).toBe(5);
});

test('good copies that could not be read for a moment are never removed', async () => {
  const { all, files } = await withSaves(3);
  const read = files.read;
  files.read = () => Promise.reject(new Error('EIO'));
  const store = openStore(files);
  expect(await store.load()).toMatchObject({ kind: 'broken', why: 'Error: EIO' });
  files.read = read;
  expect(await store.save(saved(0))).toMatchObject({ ok: false, why: 'broken' });
  expect(await store.startAgain()).toBe('started');
  for (let i = 0; i < 6; i++) expect(await store.save(saved(0))).toEqual({ ok: true });
  expect([...all.keys()]).toEqual(expect.arrayContaining(['kept-save-00000001.json', 'kept-save-00000002.json', 'kept-save-00000003.json']));
  expect(all.get('kept-save-00000003.json')).toBe(encode(saved(3)));
});

test('the real game is still there on the starts after a read error and a new game', async () => {
  const { all, files } = await withSaves(3);
  const read = files.read;
  files.read = () => Promise.reject(new Error('EIO'));
  const second = openStore(files);
  expect(await second.load()).toMatchObject({ kind: 'broken' });
  files.read = read;
  expect(await second.startAgain()).toBe('started');
  for (let i = 1; i <= 2; i++) expect(await second.save(saved(i))).toEqual({ ok: true });
  // The next start reads everything again, and saves many times.
  const third = openStore(files);
  expect(await third.load()).toMatchObject({ kind: 'ok', saved: { state: { ticks: 2 } } });
  for (let i = 3; i <= 8; i++) expect(await third.save(saved(i))).toEqual({ ok: true });
  for (let n = 1; n <= 3; n++) expect(all.get(`kept-save-0000000${n}.json`)).toBe(encode(saved(n)));
  // A kept copy's number is never given again.
  expect([...all.keys()].filter((n) => n.startsWith('save-')).sort()).toEqual([9, 10, 11].map((n) => `save-${String(n).padStart(8, '0')}.json`));
});

test('a new game waits while a copy that can not be read can not be moved aside', async () => {
  const m = memory({ 'save-00000001.json': 'x' });
  const store = openStore(m.files);
  expect(await store.load()).toMatchObject({ kind: 'broken' });
  const rename = m.files.rename;
  m.files.rename = () => Promise.reject(new Error('read-only'));
  expect(await store.startAgain()).toBe('failed');
  expect(await store.save(saved())).toMatchObject({ ok: false, why: 'broken' });
  m.files.rename = rename;
  expect(await store.startAgain()).toBe('started');
  expect(await store.save(saved(1))).toEqual({ ok: true });
  expect(m.all.get('kept-save-00000001.json')).toBe('x');
});

test('starting again does nothing when another load found the game in between', async () => {
  const { all, files } = await withSaves(3);
  const read = files.read;
  files.read = () => Promise.reject(new Error('EIO'));
  const store = openStore(files);
  expect(await store.load()).toMatchObject({ kind: 'broken' });
  files.read = read;
  expect(await store.load()).toMatchObject({ kind: 'ok', saved: { state: { ticks: 3 } } });
  expect(await store.startAgain()).toBe('not broken');
  for (let i = 4; i <= 6; i++) expect(await store.save(saved(i))).toEqual({ ok: true });
  expect(await ticksOf(files)).toBe(6);
  expect([...all.keys()].some((n) => n.startsWith('kept-'))).toBe(false);
});

test('moving a copy aside that worked but said it failed is seen at the next try', async () => {
  const m = memory({ 'save-00000001.json': 'x', 'save-00000002.json': 'y' });
  const store = openStore(m.files);
  expect(await store.load()).toMatchObject({ kind: 'broken' });
  const rename = m.files.rename;
  m.files.rename = async (a, b) => {
    await rename(a, b);
    throw new Error('EIO');
  };
  expect(await store.startAgain()).toBe('failed');
  m.files.rename = rename;
  expect(await store.startAgain()).toBe('started');
  expect(await store.save(saved(1))).toEqual({ ok: true });
  expect(m.all.get('kept-save-00000001.json')).toBe('x');
  expect(m.all.get('kept-save-00000002.json')).toBe('y');
});

test('a copy already kept is never replaced', async () => {
  // An older build, that didn't know kept copies, may have given number 1 again.
  const m = memory({ 'kept-save-00000001.json': 'real game', 'save-00000001.json': 'x' });
  const store = openStore(m.files);
  expect(await store.load()).toMatchObject({ kind: 'broken' });
  expect(await store.startAgain()).toBe('started');
  expect(m.all.get('kept-save-00000001.json')).toBe('real game');
  expect(m.all.get('kept-save-00000001-2.json')).toBe('x');
  expect(await store.save(saved(1))).toEqual({ ok: true });
  expect([...m.all.keys()]).toContain('save-00000002.json');
});

test('a draft whose rename failed is removed', async () => {
  const { all, files, store } = await withSaves(1);
  const rename = files.rename;
  files.rename = () => Promise.reject(new Error('ENOSPC'));
  expect(await store.save(saved(2))).toMatchObject({ ok: false, why: 'failed' });
  files.rename = rename;
  expect([...all.keys()].some((n) => n.endsWith('.part'))).toBe(false);
  expect(await store.save(saved(3))).toEqual({ ok: true });
  expect(await ticksOf(files)).toBe(3);
});

test('starting again is not undone by a load asked just before', async () => {
  const m = memory({ 'save-00000001.json': 'x' });
  const store = openStore(m.files);
  const first = store.load();
  const again = store.startAgain();
  expect(await first).toMatchObject({ kind: 'broken' });
  expect(await again).toBe('started');
  expect(await store.save(saved(1))).toEqual({ ok: true });
});

test('a newest copy that could not be read for a moment is kept, and counts again at the next start', async () => {
  const { all, files } = await withSaves(3);
  const read = files.read;
  files.read = (n) => (n === 'save-00000003.json' ? Promise.reject(new Error('EIO')) : read(n));
  const store = openStore(files);
  expect(await store.load()).toMatchObject({ kind: 'ok', lost: 1, saved: { state: { ticks: 2 } } });
  files.read = read;
  for (let i = 4; i <= 9; i++) expect(await store.save(saved(i))).toEqual({ ok: true });
  expect(all.get('save-00000003.json')).toBe(encode(saved(3)));
  // Once it reads again, it is one more good copy, and goes like the others.
  const next = openStore(files);
  await next.load();
  await next.save(saved(10));
  expect([...all.keys()].sort()).toEqual([8, 9, 10].map((n) => `save-${String(n).padStart(8, '0')}.json`));
});

test('a read that fails once is tried again before an older copy is taken', async () => {
  const disk = new FakeStorage();
  const files = throwingFiles(disk);
  const first = openStore(files);
  await first.load();
  for (let i = 1; i <= 3; i++) expect(await first.save(saved(i))).toEqual({ ok: true });
  disk.failNext('read');
  expect(await openStore(files).load()).toMatchObject({ kind: 'ok', lost: 0, saved: { state: { ticks: 3 } } });
});

test('a save never lowers the highest time seen, after an earlier save or after a load', async () => {
  const m = memory();
  const store = openStore(m.files);
  await store.load();
  expect(await store.save(saved(1, { highestTimeSeen: 1000 }))).toEqual({ ok: true });
  expect(await store.save(saved(2, { highestTimeSeen: 5 }))).toEqual({ ok: true });
  expect(await openStore(m.files).load()).toMatchObject({ kind: 'ok', saved: { state: { ticks: 2 }, time: { highestTimeSeen: 1000 } } });
  const next = openStore(m.files);
  await next.load();
  expect(await next.save(saved(3, { highestTimeSeen: 7 }))).toEqual({ ok: true });
  expect(await openStore(m.files).load()).toMatchObject({ kind: 'ok', saved: { state: { ticks: 3 }, time: { highestTimeSeen: 1000 } } });
});

test('a game opened twice never writes over what a newer version saved since', async () => {
  const { all, files, store } = await withSaves(2);
  all.set('save-00000003.json', changed((f) => (f.format = 2)));
  const before = new Map(all);
  expect(await store.save(saved(9))).toMatchObject({ ok: false, why: 'changed' });
  expect(all).toEqual(before);
  expect(await store.load()).toEqual({ kind: 'newer', format: 2 });
  expect(await ticksOf(files)).toBe('newer');
});

test('a game opened twice never writes over what the other one saved', async () => {
  const { files, store: a } = await withSaves(1);
  const b = openStore(files);
  await b.load();
  for (let i = 2; i <= 6; i++) expect(await b.save(saved(5000 + i))).toEqual({ ok: true });
  expect(await a.save(saved(2))).toMatchObject({ ok: false, why: 'changed' });
  expect(await ticksOf(files)).toBe(5006);
  // Once it has loaded again, it saves after the other one.
  await a.load();
  expect(await a.save(saved(7))).toEqual({ ok: true });
  expect(await ticksOf(files)).toBe(7);
});

test('a save cut short by another copy of the game, after its draft was written, leaves no draft behind', async () => {
  const { all, files, store } = await withSaves(1);
  // Another copy of the game (an older build, another tab) writes a newer save just after this draft was read back.
  const read = files.read;
  files.read = async (n) => {
    const text = await read(n);
    if (n.endsWith('.part')) all.set('save-00000009.json', encode(saved(5000)));
    return text;
  };
  expect(await store.save(saved(2))).toMatchObject({ ok: false, why: 'changed' });
  expect([...all.keys()].filter((n) => n.endsWith('.part'))).toEqual([]);
});

test('one copy that can not be removed does not stop the cleaning', async () => {
  const { all, files, store } = await withSaves(3);
  const remove = files.remove;
  files.remove = (n) => (n === 'save-00000001.json' ? Promise.reject(new Error('locked')) : remove(n));
  for (let i = 4; i <= 9; i++) expect(await store.save(saved(i))).toEqual({ ok: true });
  expect([...all.keys()].sort()).toEqual([1, 7, 8, 9].map((n) => `save-0000000${n}.json`));
});

test('a rename that worked but said it failed still counts, and saving goes on', async () => {
  const { files, store } = await withSaves(2);
  const rename = files.rename;
  files.rename = async (a, b) => {
    await rename(a, b);
    throw new Error('EEXIST');
  };
  expect(await store.save(saved(3))).toEqual({ ok: true });
  files.rename = rename;
  expect(await store.save(saved(4))).toEqual({ ok: true });
  expect(await ticksOf(files)).toBe(4);
});

test('a rename that worked but said it failed, and could not be checked, does not stop the next saves', async () => {
  const { files, store } = await withSaves(1);
  const { read, rename } = files;
  files.rename = async (a, b) => {
    await rename(a, b);
    files.read = () => Promise.reject(new Error('EIO'));
    throw new Error('EEXIST');
  };
  expect(await store.save(saved(2))).toMatchObject({ ok: false, why: 'failed' });
  files.read = read;
  files.rename = rename;
  for (let i = 3; i <= 5; i++) expect(await store.save(saved(i))).toEqual({ ok: true });
  expect(await ticksOf(files)).toBe(5);
});

test('saves asked at the same time are written one after the other', async () => {
  const { files, store } = await withSaves(1);
  await Promise.all([store.save(saved(2)), store.save(saved(3)), store.save(saved(4))]);
  expect(await ticksOf(files)).toBe(4);
});

test('a disk that keeps only half is noticed', async () => {
  const { files, store } = await withSaves(2);
  const write = files.write;
  files.write = (n, t) => write(n, t.slice(0, 80));
  expect(await store.save(saved(3))).toMatchObject({ ok: false, why: 'failed' });
  expect(await ticksOf(files)).toBe(2);
});

test('a code survives line breaks, and a wrong one is refused', () => {
  const code = toCode({ ...saved(8), note: 'crème brûlée' } as Saved);
  expect(code).toMatch(/^LANE-[\w-]+$/);
  expect(fromCode(` ${code.replace(/(.{40})/g, '$1\n')}`)).toMatchObject({ kind: 'ok', saved: { state: { ticks: 8 }, note: 'crème brûlée' } });
  expect(fromCode('LANE-'.padEnd(LONGEST + 1, 'A'))).toEqual({ kind: 'broken', why: 'it is too long' });
  for (const wrong of ['', 'hello', 'LANE-', code.slice(0, -4), code.replace('A', '!'), code.slice(5)]) expect(fromCode(wrong).kind).toBe('broken');
});
