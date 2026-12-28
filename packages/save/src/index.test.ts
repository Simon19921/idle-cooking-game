import { data } from '@leftover-lane/data';
import { mul, num, pow } from '@leftover-lane/num';
import { apply, newGame, step } from '@leftover-lane/rules';
import { expect, test } from 'vitest';
import { checksum } from './format.ts';
import { decode, encode, type Files, fromCode, openStore, type Saved, toCode } from './index.ts';

const saved = (ticks = 0): Saved => ({ state: { ...newGame(data, 9), ticks }, createdAt: 1, savedAt: 5, highestTimeSeen: 5 });
const played = step(apply({ ...newGame(data, 9), coins: num(1e6) }, { type: 'buy station', id: 'toast', amount: 10 }, data).state, 500, data);
const sample = encode({ ...saved(), state: played });
type Loose = Record<string, unknown>;
/** A saved text with something changed in it, and the right checksum again. */
function changed(change: (file: { format: number; body: Loose & { state: Loose } }) => void, text = encode(saved())) {
  const file = JSON.parse(text);
  change(file);
  return JSON.stringify({ ...file, check: checksum(JSON.stringify(file.body)) });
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
  const state = { ...newGame(data, 4), coins: mul(pow(10, 4000), 3), earned: pow(10, 5000), stars: num(12.5), stock: { roast: { fresh: 0.1, good: 1 / 3, tired: 7 } }, herbs: { station: 'soup', ticks: 4 } };
  const all = { ...saved(), state };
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

test('any character changed or cut is seen', () => {
  for (let i = 0; i < sample.length; i += 7) {
    expect(decode(sample.slice(0, i)).kind).toBe('broken');
    expect(decode(`${sample.slice(0, i)}~${sample.slice(i + 1)}`).kind).not.toBe('ok');
  }
});

test.each<[string, (state: Loose) => void]>([
  ['no coins', (s) => delete s.coins],
  ['coins that are no number', (s) => (s.coins = 'NaN')],
  ['coins under zero', (s) => (s.coins = '-5')],
  ['a level that is no number', (s) => (s.stations = { toast: '5' })],
  ['cards that are no list', (s) => (s.cards = {})],
  ['stock without its states', (s) => (s.stock = { roast: { fresh: 1 } })],
  ['a fridge that never rings', (s) => (s.fridgeBell = 0)],
])('a game with %s is refused even with a good checksum', (_, spoil) => {
  expect(decode(changed((f) => spoil(f.body.state))).kind).toBe('broken');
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
  for (const wrong of ['', 'hello', 'LANE-', code.slice(0, -4), code.replace('A', '!'), code.slice(5)]) expect(fromCode(wrong).kind).toBe('broken');
});
