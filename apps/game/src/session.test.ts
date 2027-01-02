// The save session: a game kept across visits, time away paid by the clock rules, and nothing lost when the page goes at any moment.
import { data } from '@leftover-lane/data';
import { compare, num } from '@leftover-lane/num';
import { apply, away, newGame, type State, step } from '@leftover-lane/rules';
import { openStore } from '@leftover-lane/save';
import { FakeClock, FakeStorage, type Storage, throwingFiles } from '@leftover-lane/services';
import { expect, test } from 'vitest';
import { FrameClock, Loop } from './loop.ts';
import { wordsFor } from './menus/format.ts';
import { noticeOf } from './notice.ts';
import { startSession, watchPage } from './session.ts';

const HOUR = 3_600_000;
const CAP = data.stations.offlineCapHours * HOUR;
/** A kitchen that earns: toast bought, and a little played. */
const earning = (ticks = 100): State => step(apply({ ...newGame(data, 3), coins: num(1e6) }, { type: 'buy station', id: 'toast', amount: 10 }, data).state, ticks, data);
const tick = () => new Promise((done) => setTimeout(done, 0));
/** Promise steps only, no timer: what a page still runs after its pagehide handler, before it goes. */
const microtasks = async () => {
  for (let i = 0; i < 500; i++) await null;
};

/** A session on these files and clocks, with the Loop it saves from. */
async function open(storage: Storage | null, clock: FakeClock, seed = 7) {
  const session = await startSession({ storage, clock, data, seed });
  const loop = new Loop(session.start, data);
  session.play(loop);
  return { session, loop };
}
/** What the files hold now, read by a store of its own. */
async function latest(storage: Storage) {
  const l = await openStore(throwingFiles(storage)).load();
  return l.kind === 'ok' ? l.saved : l.kind;
}
const saves = (s: FakeStorage) => [...s.files.keys()].filter((n) => /^save-\d+\.json$/.test(n));

test('with nothing saved, a new game starts, and is saved at once', async () => {
  const storage = new FakeStorage();
  const { session } = await open(storage, new FakeClock());
  expect(session.start).toEqual(newGame(data, 7));
  expect(session.away).toBeNull();
  expect(session.problem).toBeNull();
  expect(saves(storage)).toHaveLength(1);
});

test('a saved game opens again as it was', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const first = await open(storage, clock);
  first.loop.replace(earning());
  expect(await first.session.save()).toBe('saved');
  clock.restart();
  const again = await open(storage, clock);
  expect(again.session.start).toEqual(earning());
  expect(again.session.away).toBeNull();
});

test('time away is paid through the rules, never past the cap', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock();
  const first = await open(storage, clock);
  first.loop.replace(earning());
  await first.session.save();

  clock.advance(2 * HOUR);
  const second = await open(storage, clock);
  expect(second.session.start).toEqual(away(earning(), 2 * HOUR, data));
  expect(second.session.away?.paid).toBe(2 * HOUR);
  expect(compare(second.session.away!.coins, 0)).toBeGreaterThan(0);

  clock.advance(10 * HOUR);
  const third = await open(storage, clock);
  expect(third.session.away?.paid).toBe(CAP);
  expect(third.session.start).toEqual(away(second.session.start, CAP, data));
});

test("moving the phone's clock or time zone between two visits pays nothing more", async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock();
  const first = await open(storage, clock);
  first.loop.replace(earning());
  await first.session.save();
  clock.advance(HOUR);
  clock.moveWall(3 * 24 * HOUR);
  clock.setZone(600);
  const second = await open(storage, clock);
  expect(second.session.away?.paid).toBe(HOUR);
  expect(second.session.away?.held).toBe(0);
  expect(second.session.start).toEqual(away(earning(), HOUR, data));
});

test('in a browser, a clock turned back gives nothing, and turned forward again counts only the real time once', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const first = await open(storage, clock);
  first.loop.replace(earning());
  await first.session.save();

  clock.restart(HOUR);
  clock.moveWall(-24 * HOUR);
  const back = await open(storage, clock);
  expect(back.session.away).toBeNull();
  expect(back.session.start).toEqual(earning());

  clock.restart();
  clock.moveWall(24 * HOUR);
  const forward = await open(storage, clock);
  expect(forward.session.away?.paid).toBe(0);
  expect(forward.session.away?.held).toBe(HOUR);
  expect(forward.session.start).toEqual(earning());
});

test('time held for a time check is kept across visits, up to the cap', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  await open(storage, clock);
  clock.restart(30 * 60_000);
  expect((await open(storage, clock)).session.away?.held).toBe(30 * 60_000);
  clock.restart(30 * 60_000);
  expect((await open(storage, clock)).session.away?.held).toBe(HOUR);
  clock.restart(10 * HOUR);
  expect((await open(storage, clock)).session.away?.held).toBe(CAP);
});

test('a phone stopped in the middle of a write opens the game saved before', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock();
  const first = await open(storage, clock);
  first.loop.replace(earning());
  await first.session.save();
  first.loop.replace(earning(500));
  storage.crashNextWrite();
  expect(await first.session.save()).toBe('refused');
  expect(first.session.problem).toBe('not saving');

  clock.restart();
  const again = await open(storage, clock);
  expect(again.session.start).toEqual(earning());
  expect(again.session.problem).toBeNull();
});

test('a failed write is told to the player, and the next good save clears it', async () => {
  const storage = new FakeStorage();
  const { session, loop } = await open(storage, new FakeClock());
  loop.replace(earning());
  storage.failNext('write');
  await session.save();
  expect(session.problem).toBe('not saving');
  const words = wordsFor(data, 'fr');
  expect(noticeOf(session, words)?.lines).toEqual([words('notice.not-saving')]);
  expect(await session.save()).toBe('saved');
  expect(session.problem).toBeNull();
});

test('hiding or closing the page saves at once, with no timer to wait for', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock();
  const { session, loop } = await open(storage, clock);
  let every: (() => void) | undefined;
  const win = Object.assign(new EventTarget(), { setInterval: (work: () => void) => ((every = work), 1), clearInterval: () => (every = undefined) });
  const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const stop = watchPage(session, { win, doc });

  loop.replace(earning());
  every?.();
  await microtasks();
  expect((await latest(storage)) as object).toMatchObject({ state: earning() });

  loop.replace(earning(200));
  doc.visibilityState = 'hidden';
  doc.dispatchEvent(new Event('visibilitychange'));
  await microtasks();
  expect((await latest(storage)) as object).toMatchObject({ state: earning(200) });

  loop.replace(earning(300));
  win.dispatchEvent(new Event('pagehide'));
  await microtasks();
  expect((await latest(storage)) as object).toMatchObject({ state: earning(300) });

  // Hidden, the interval writes nothing.
  const count = storage.calls.length;
  every?.();
  await microtasks();
  expect(storage.calls.length).toBe(count);
  stop();
  expect(every).toBeUndefined();
});

test('the time a page was hidden is paid as time away when it shows again', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const { session, loop } = await open(storage, clock);
  loop.replace(earning());
  await session.hide();
  clock.advance(2 * HOUR);
  await session.show();
  expect(loop.state).toEqual(away(earning(), 2 * HOUR, data));
  expect(session.away?.paid).toBe(2 * HOUR);
  session.seen();
  expect(session.away).toBeNull();
  expect((await latest(storage)) as object).toMatchObject({ state: away(earning(), 2 * HOUR, data) });
});

test('saves asked together never overlap, and those asked meanwhile become one', async () => {
  const fake = new FakeStorage();
  let busy = 0;
  let most = 0;
  /** Each call takes a moment, so that two saves could run together if nothing kept them apart. */
  const slow = Object.fromEntries((['list', 'read', 'write', 'rename', 'remove'] as const).map((op) => [op, async (...args: [string, string]) => {
    most = Math.max(most, ++busy);
    await tick();
    const r = await (fake[op].bind(fake) as (...a: [string, string]) => Promise<unknown>)(...args);
    busy--;
    return r;
  }])) as unknown as Storage;
  const { session, loop } = await open(slow, new FakeClock());
  const before = fake.calls.filter((c) => c.startsWith('write')).length;
  loop.replace(earning(1));
  const a = session.save();
  loop.replace(earning(2));
  const b = session.save();
  loop.replace(earning(3));
  const c = session.save();
  expect(await Promise.all([a, b, c])).toEqual(['saved', 'saved', 'saved']);
  expect(most).toBe(1);
  expect(fake.calls.filter((x) => x.startsWith('write')).length - before).toBe(2);
  expect((await latest(fake)) as object).toMatchObject({ state: earning(3) });
});

test('a saved game that cannot be read: nothing is saved over it until the player keeps the new game', async () => {
  const storage = new FakeStorage();
  storage.files.set('save-00000001.json', 'not a game');
  const { session, loop } = await open(storage, new FakeClock());
  expect(session.problem).toBe('broken');
  expect(session.start).toEqual(newGame(data, 7));
  loop.replace(earning());
  expect(await session.save()).toBe('refused');
  expect(saves(storage)).toEqual(['save-00000001.json']);
  expect(noticeOf(session, wordsFor(data, 'en'))?.button?.does).toBe('start again');

  expect(await session.startAgain()).toBe('started');
  expect(session.problem).toBeNull();
  expect(storage.files.get('kept-save-00000001.json')).toBe('not a game');
  expect((await latest(storage)) as object).toMatchObject({ state: earning() });
});

test('when another window saved the game, it is loaded again and goes on from there', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const one = await open(storage, clock);
  const two = await open(storage, clock);
  two.loop.replace(earning(50));
  expect(await two.session.save()).toBe('saved');
  one.loop.replace(earning(10));
  expect(await one.session.save()).toBe('refused');
  expect(one.session.problem).toBe('reloaded');
  expect(one.loop.state).toEqual(earning(50));
  // Its next save goes on from the other window's, and keeps it.
  one.loop.replace(earning(60));
  expect(await one.session.save()).toBe('saved');
  expect((await latest(storage)) as object).toMatchObject({ state: earning(60) });
});

test('without storage the game plays on, and says it is not saved', async () => {
  const { session } = await open(null, new FakeClock());
  expect(session.start).toEqual(newGame(data, 7));
  expect(session.problem).toBe('not saving');
  expect(await session.save()).toBe('off');
});

test('a storage that cannot list its files writes nothing until it can, then goes on from the game it finds there', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock();
  const first = await open(storage, clock);
  first.loop.replace(earning());
  expect(await first.session.save()).toBe('saved');
  const before = storage.calls.length;

  // The list fails when the page opens and at the first save after it.
  storage.failNext('list');
  storage.failNext('list');
  const { session, loop } = await open(storage, clock);
  expect(session.problem).toBe('not saving');
  expect(storage.calls.slice(before).filter((c) => c.startsWith('write'))).toEqual([]);

  // Then it works: the saved game is found and played on, never written over by the new one.
  expect(await session.save()).toBe('saved');
  expect(session.problem).toBe('found');
  expect(loop.state.stations).toEqual(earning().stations);
  session.seen();
  expect(session.problem).toBeNull();
});

test('held time is paid when an answer brings the server time, and only once', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const first = await open(storage, clock);
  first.loop.replace(earning());
  expect(await first.session.save()).toBe('saved');
  clock.restart(2 * HOUR);
  const { session, loop } = await open(storage, clock);
  expect(session.away?.held).toBe(2 * HOUR);
  const coins = loop.state.coins;
  expect(await session.heard(clock.trueTime)).toBe('saved');
  expect(session.away?.paid).toBe(2 * HOUR);
  expect(session.away?.held).toBe(0);
  expect(loop.state.coins).toEqual(away(earning(), 2 * HOUR, data).coins);
  expect(compare(loop.state.coins, coins)).toBeGreaterThan(0);
  const paid = loop.state.coins;
  await session.heard(clock.trueTime);
  expect(loop.state.coins).toEqual(paid);
});

test('every text of the notice has its words in both languages', () => {
  for (const language of ['en', 'fr'] as const) {
    const words = wordsFor(data, language);
    const keys = ['time.hours-minutes', 'time.minutes', 'notice.away', 'notice.held', 'notice.idle', 'notice.seen', 'notice.broken', 'notice.start-again', 'notice.start-failed', 'notice.newer', 'notice.not-saving', 'notice.reloaded', 'notice.older-copy', 'notice.found'];
    for (const k of keys) expect(words.has(k), k).toBe(true);
    const n = noticeOf({ away: { coins: num(1234), paid: 2 * HOUR + 5 * 60_000, held: 45 * 60_000, idle: false }, problem: null }, words);
    expect(n?.lines.join(' ')).toMatch(language === 'en' ? /2 h 05 min.*1\.23K.*45 min/ : /2 h 05 min.*1,23k.*45 min/);
  }
});

/** A visit to the browser test version, which pays a closed page on the wall clock's word. */
async function visit(storage: Storage, clock: FakeClock) {
  const session = await startSession({ storage, clock, data, payClosedPage: true, seed: 7 });
  session.play(new Loop(session.start, data));
  return session;
}

test('the browser test version pays a closed page, never past the cap and never the same hours twice', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const first = await open(storage, clock);
  first.loop.replace(earning());
  await first.session.save();
  clock.restart(HOUR);
  const back = await visit(storage, clock);
  expect(back.away).toMatchObject({ paid: HOUR, held: 0 });
  expect(back.start).toEqual(away(earning(), HOUR, data));
  clock.restart();
  expect((await visit(storage, clock)).away).toBeNull();
  clock.restart(10 * HOUR);
  expect((await visit(storage, clock)).away?.paid).toBe(CAP);
  clock.restart();
  expect((await visit(storage, clock)).away).toBeNull();
  clock.moveWall(-3 * HOUR);
  clock.restart();
  expect((await visit(storage, clock)).away).toBeNull();
});

test("in the real app, moving the phone's clock pays nothing, restarted or not, even with the test version's setting on", async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock();
  const first = await open(storage, clock);
  first.loop.replace(earning());
  await first.session.save();
  clock.moveWall(24 * HOUR);
  expect((await visit(storage, clock)).start).toEqual(earning());
  clock.restart();
  clock.moveWall(24 * HOUR);
  const after = await visit(storage, clock);
  expect(after.start).toEqual(earning());
  expect(after.away?.paid).toBe(0);
});

test('the browser test version pays a phone that slept with the page open, hidden or not, once', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const session = await visit(storage, clock);
  const loop = new Loop(earning(), data);
  session.play(loop);
  await session.save();
  // Asleep, the page's own clock stands still and only the wall clock goes on.
  await session.hide();
  clock.moveWall(HOUR);
  await session.show();
  expect(loop.state).toEqual(away(earning(), HOUR, data));
  expect(session.away?.paid).toBe(HOUR);
  session.seen();
  clock.moveWall(2 * HOUR);
  await session.save();
  expect(session.away?.paid).toBe(2 * HOUR);
  session.seen();
  await session.save();
  await session.hide();
  await session.show();
  expect(session.away).toBeNull();
  clock.restart();
  expect((await visit(storage, clock)).away).toBeNull();
});

test('a phone that counts its starts pays nothing for a moved clock while the game is open or hidden', async () => {
  const clock = new FakeClock();
  const session = await visit(new FakeStorage(), clock);
  const loop = new Loop(earning(), data);
  session.play(loop);
  clock.moveWall(5 * HOUR);
  await session.save();
  await session.hide();
  clock.moveWall(5 * HOUR);
  await session.show();
  expect(loop.state).toEqual(earning());
  expect(session.away).toBeNull();
});

test('a page that stood still without being hidden loses nothing: the frame brings its most, the session the rest', async () => {
  const frames = new FrameClock(300_000);
  frames.reset(0);
  expect([frames.take(HOUR), frames.missed]).toEqual([300_000, HOUR - 300_000]);
  expect([frames.take(HOUR + 16), frames.missed]).toEqual([16, 0]);
  const { session, loop } = await open(new FakeStorage(), new FakeClock({ browser: true }));
  loop.replace(earning());
  await session.missed(HOUR);
  expect(loop.state).toEqual(away(earning(), HOUR, data));
});

test('time away with nothing cooking by itself says why it earned nothing', () => {
  const words = wordsFor(data, 'en');
  expect(noticeOf({ away: { coins: num(0), paid: HOUR, held: 0, idle: true }, problem: null }, words)?.lines[0]).toContain('Nothing cooks by itself yet');
});

test('opening the game again after a few seconds pays them without a word', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const first = await open(storage, clock);
  first.loop.replace(earning());
  await first.session.save();
  clock.restart(20_000);
  const back = await visit(storage, clock);
  expect(back.start).toEqual(away(earning(), 20_000, data));
  expect(back.away).toBeNull();
  expect(noticeOf(back, wordsFor(data, 'en'))).toBeNull();
});

test('in a place with an oven, time away tells what waits in it, opened again or only hidden', async () => {
  const words = wordsFor(data, 'en');
  const bakery: State = { ...earning(), place: 1, oven: num(0), ovenBell: 110 * 10 };
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const first = await open(storage, clock);
  first.loop.replace(bakery);
  await first.session.save();
  clock.restart(70_000);
  const back = await visit(storage, clock);
  // No batch came out: the purse didn't move, the oven did.
  expect(back.start.coins).toEqual(bakery.coins);
  expect(compare(back.away!.coins, num(0))).toBe(1);
  expect(back.away?.coins).toEqual(back.start.oven);
  expect(noticeOf(back, words)?.lines[0]).toMatch(/^While you were away \(1 min\)/);
  const loop = new Loop(bakery, data);
  back.play(loop);
  await back.hide();
  clock.advance(70_000);
  await back.show();
  expect(back.away?.coins).toEqual(loop.state.oven);
});

test('a very rich player is told what time away made, though the purse is too large to show it', async () => {
  const storage = new FakeStorage();
  const clock = new FakeClock({ browser: true });
  const first = await open(storage, clock);
  first.loop.replace({ ...earning(), coins: num(1e30) });
  await first.session.save();
  clock.restart(HOUR);
  expect(compare((await visit(storage, clock)).away!.coins, num(0))).toBe(1);
});
