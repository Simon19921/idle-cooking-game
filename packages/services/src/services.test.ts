// The failures each fake can be told to have (WO-09 acceptance), and what the game can count on when they happen.
import { describe, expect, test } from 'vitest';
import { createFakes, describe as describeThrown, FakeStorage, guard, ok, throwingFiles } from './index.ts';

const DAY = 24 * 3_600_000;

describe('storage', () => {
  test('a crash mid-write leaves only the start of the text, and says it failed', async () => {
    const s = new FakeStorage();
    s.crashNextWrite();
    const r = await s.write('save.part', '0123456789');
    expect(r.ok || r.why).toBe('failed');
    expect(s.files.get('save.part')).toBe('01234');
    expect((await s.write('save.part', '0123456789')).ok).toBe(true);
  });

  test('a full disk keeps what fits', async () => {
    const s = new FakeStorage();
    s.room = 8;
    await s.write('a', 'abc');
    const r = await s.write('b', 'defghijk');
    expect(r.ok || r.why).toBe('full');
    expect(s.files.get('b')).toBe('defgh');
  });

  test('a rename can take effect and still answer failed', async () => {
    const s = new FakeStorage();
    await s.write('draft', 'x');
    s.renameThenFail();
    expect((await s.rename('draft', 'final')).ok).toBe(false);
    expect(s.files.get('final')).toBe('x');
    expect(s.files.has('draft')).toBe(false);
  });

  test('any call can fail once on command, changing nothing', async () => {
    const s = new FakeStorage();
    await s.write('a', 'x');
    for (const op of ['list', 'read', 'write', 'rename', 'remove'] as const) s.failNext(op);
    expect((await s.list()).ok).toBe(false);
    expect((await s.read('a')).ok).toBe(false);
    expect((await s.write('a', 'y')).ok).toBe(false);
    expect((await s.rename('a', 'b')).ok).toBe(false);
    expect((await s.remove('a')).ok).toBe(false);
    expect([...s.files]).toEqual([['a', 'x']]);
    expect((await s.read('a')).ok).toBe(true);
  });

  test('throwingFiles gives the same files to code that expects errors thrown (packages/save)', async () => {
    const s = new FakeStorage();
    const files = throwingFiles(s);
    await files.write('a', 'x');
    expect(await files.read('a')).toBe('x');
    await expect(files.read('b')).rejects.toThrow(/^missing/);
    s.failNext('rename');
    await expect(files.rename('a', 'c')).rejects.toThrow(/^failed/);
    expect(await files.list()).toEqual(['a']);
  });
});

describe('ads', () => {
  test('closed without rewarded grants nothing', async () => {
    const { ads } = createFakes();
    ads.willClose();
    expect(await ads.show('double_tips')).toEqual(ok({ kind: 'closed' }));
  });

  test('the same reward can be heard twice: the id lets the game grant it once', async () => {
    const { ads } = createFakes();
    ads.willReward('r-1');
    ads.willReward('r-1');
    const a = await ads.show('double_tips');
    const b = await ads.show('double_tips');
    expect(a).toEqual(b);
  });

  test('no ad ready, or an error, answers a failure', async () => {
    const { ads } = createFakes();
    ads.willFail();
    expect((await ads.show('x')).ok).toBe(false);
    ads.available = false;
    expect(await ads.ready('x')).toBe(false);
    const r = await ads.show('x');
    expect(r.ok || r.why).toBe('not ready');
    expect(ads.shown).toEqual(['x']);
  });
});

describe('purchases', () => {
  test('a pending purchase grants nothing until it is bought, and the change is heard', async () => {
    const { purchases } = createFakes();
    const heard: string[] = [];
    const stop = purchases.onChange((p) => heard.push(`${p.token} ${p.state}`));
    purchases.willPend();
    const r = await purchases.buy('remove_waiting');
    expect(r.ok && r.value.state).toBe('pending');
    const token = r.ok ? r.value.token : '';
    purchases.complete(token);
    purchases.refund(token);
    stop();
    purchases.complete(token);
    expect(heard).toEqual([`${token} bought`, `${token} refunded`]);
    const owned = await purchases.owned();
    expect(owned.ok && owned.value[0]?.state).toBe('refunded');
  });

  test('a pending purchase that is never paid disappears', async () => {
    const { purchases } = createFakes();
    purchases.willPend();
    const r = await purchases.buy('remove_waiting');
    purchases.drop(r.ok ? r.value.token : '');
    expect(await purchases.owned()).toEqual(ok([]));
  });

  test('restoring answers what the store knows, and finish is recorded', async () => {
    const { purchases } = createFakes();
    const r = await purchases.buy('remove_waiting');
    const token = r.ok ? r.value.token : '';
    expect((await purchases.finish(token)).ok).toBe(true);
    expect(purchases.finished.has(token)).toBe(true);
    expect(await purchases.owned()).toEqual(ok([{ productId: 'remove_waiting', token, state: 'bought' }]));
  });

  test('cancelled, offline and a listener that throws never crash the game', async () => {
    const { purchases } = createFakes();
    purchases.willCancel();
    const c = await purchases.buy('remove_waiting');
    expect(c.ok || c.why).toBe('cancelled');
    purchases.onChange(() => {
      throw new Error('a screen bug');
    });
    purchases.willPend();
    const p = await purchases.buy('remove_waiting');
    expect(() => purchases.complete(p.ok ? p.value.token : '')).not.toThrow();
    purchases.online = false;
    expect((await purchases.owned()).ok).toBe(false);
  });
});

describe('stats and crashes', () => {
  test('events are kept in a list for the tests', () => {
    const { stats } = createFakes();
    stats.log('clock_moved', { minutes: 1440 });
    expect(stats.named('clock_moved')).toEqual([{ name: 'clock_moved', params: { minutes: 1440 } }]);
    stats.broken = true;
    expect(stats.log('clock_moved').ok).toBe(false);
  });

  test('errors and notes are recorded as text', () => {
    const { crashes } = createFakes();
    crashes.record(new TypeError('bad'), 'kitchen');
    crashes.note('bought soup level 3');
    expect(crashes.errors).toEqual([{ message: 'TypeError: bad', where: 'kitchen' }]);
    expect(crashes.notes).toEqual(['bought soup level 3']);
  });
});

describe('remote settings', () => {
  test('a given file, a broken one, a foreign one, or nothing', async () => {
    const { remoteSettings, clock } = createFakes();
    expect((await remoteSettings.fetch()).ok).toBe(false); // nothing published yet
    remoteSettings.give('{"version":2}');
    expect(await remoteSettings.fetch()).toEqual(ok({ text: '{"version":2}', serverTime: clock.trueTime }));
    remoteSettings.giveBroken();
    const broken = await remoteSettings.fetch();
    expect(broken.ok && (() => JSON.parse(broken.value.text))).toThrow();
    remoteSettings.giveNothing('bad signature');
    const foreign = await remoteSettings.fetch();
    expect(foreign.ok || foreign.why).toBe('bad signature');
    remoteSettings.giveNothing();
    const none = await remoteSettings.fetch();
    expect(none.ok || none.why).toBe('offline');
    expect(remoteSettings.asked).toBe(5);
  });
});

describe('feedback', () => {
  test('offline for days, nothing is lost, and all is sent once back online', async () => {
    const { feedback, clock } = createFakes();
    feedback.online = false;
    await feedback.send({ text: 'first', version: '0.1.0' });
    clock.advance(3 * DAY);
    await feedback.send({ text: 'second', version: '0.1.0' });
    expect((await feedback.flush()).ok).toBe(false);
    expect(await feedback.waiting()).toBe(2);
    clock.advance(2 * DAY);
    feedback.online = true;
    expect(await feedback.flush()).toEqual(ok({ sent: 2, waiting: 0, serverTime: clock.trueTime }));
    expect(feedback.delivered.map((r) => r.text)).toEqual(['first', 'second']);
  });
});

describe('board', () => {
  test('a given list, an error, nothing, or a refused name', async () => {
    const { board, clock } = createFakes();
    board.rows = [{ name: 'Ana', kitchen: 3, stars: '1.2e6', dish: 'soup', at: 1 }];
    expect(await board.top(10)).toEqual(ok({ rows: board.rows, serverTime: clock.trueTime }));
    board.refused = ['rude'];
    const refused = await board.submit({ name: 'RUDE', kitchen: 1, stars: '0', dish: 'toast' });
    expect(refused.ok || refused.why).toBe('refused name');
    expect((await board.submit({ name: 'Ben', kitchen: 1, stars: '0', dish: 'toast' })).ok).toBe(true);
    expect(board.rows.map((r) => r.name)).toEqual(['Ana', 'Ben']);
    board.broken = true;
    expect((await board.top(1)).ok).toBe(false);
    board.broken = false;
    board.online = false;
    const off = await board.top(1);
    expect(off.ok || off.why).toBe('offline');
  });
});

describe('consent', () => {
  test('answers yes, no or not asked', async () => {
    const { consent } = createFakes();
    expect(consent.status()).toBe('not asked');
    consent.willAnswer('no');
    expect(await consent.ask()).toEqual(ok('no'));
    expect(consent.status()).toBe('no');
    consent.willAnswer('not asked');
    expect(await consent.ask()).toEqual(ok('not asked'));
    expect(consent.shown).toBe(1);
  });
});

describe('results', () => {
  test('guard turns a throw or a rejection into a failure', async () => {
    expect(await guard('failed', () => ok(1))).toEqual(ok(1));
    const thrown = await guard('failed', () => {
      throw new Error('plugin missing');
    });
    expect(thrown).toEqual({ ok: false, why: 'failed', message: 'Error: plugin missing' });
    const rejected = await guard('offline', () => Promise.reject(new Error('no network')));
    expect(rejected.ok || rejected.why).toBe('offline');
  });

  test('anything thrown becomes text, even what refuses to', () => {
    expect(describeThrown(null)).toBe('null');
    expect(describeThrown({ toString: () => { throw new Error(); } })).toMatch(/cannot be shown/);
  });
});
