// Contract tests: what any adapter of a service must do, the fakes and the real ones alike (WO-09).
// A real adapter's test file calls the contract with a way to make it, as src/fakes.test.ts does for the fakes.
// Failures on command are the fakes' own tests: a real adapter can't be told to fail.
import { describe, expect, test } from 'vitest';
import type { Ads } from './ads.ts';
import type { Board } from './board.ts';
import type { Clock } from './clock.ts';
import type { Consent } from './consent.ts';
import type { Crashes } from './crashes.ts';
import type { Feedback } from './feedback.ts';
import type { Purchases } from './purchases.ts';
import type { RemoteSettings } from './remote-settings.ts';
import type { Result } from './result.ts';
import type { Stats } from './stats.ts';
import type { Storage } from './storage.ts';

type Make<T> = () => T | Promise<T>;

/** A result is a plain object with `ok`, and a failure says why in a word and a message. */
function isResult(r: Result<unknown, string>) {
  expect(typeof r.ok).toBe('boolean');
  if (!r.ok) {
    expect(r.why).toMatch(/^[a-z ]+$/);
    expect(typeof r.message).toBe('string');
  }
}

/** `make` gives an empty storage each time. */
export function storageContract(name: string, make: Make<Storage>) {
  describe(`${name} keeps files as Storage must`, () => {
    test('a written file reads back the same, and is listed', async () => {
      const s = await make();
      const text = 'é😀\n{"a":1}'.repeat(50);
      expect((await s.write('one.json', text)).ok).toBe(true);
      expect(await s.read('one.json')).toEqual({ ok: true, value: text });
      expect(await s.list()).toEqual({ ok: true, value: ['one.json'] });
    });

    test('writing again replaces the whole text', async () => {
      const s = await make();
      await s.write('a', 'a long first text');
      await s.write('a', 'short');
      expect(await s.read('a')).toEqual({ ok: true, value: 'short' });
    });

    test('a missing file answers missing, without throwing', async () => {
      const r = await (await make()).read('nothing-here');
      isResult(r);
      expect(r.ok || r.why).toBe('missing');
    });

    test('rename gives a file its new name and replaces one of that name', async () => {
      const s = await make();
      await s.write('draft', 'new');
      await s.write('final', 'old');
      expect((await s.rename('draft', 'final')).ok).toBe(true);
      expect(await s.read('final')).toEqual({ ok: true, value: 'new' });
      const list = await s.list();
      expect(list.ok && list.value).toEqual(['final']);
    });

    test('renaming a missing file answers missing and changes nothing', async () => {
      const s = await make();
      await s.write('keep', 'x');
      const r = await s.rename('nothing-here', 'keep');
      expect(r.ok || r.why).toBe('missing');
      expect(await s.read('keep')).toEqual({ ok: true, value: 'x' });
    });

    test('remove takes a file away, and removing a missing one is fine', async () => {
      const s = await make();
      await s.write('gone', 'x');
      expect((await s.remove('gone')).ok).toBe(true);
      expect((await s.remove('gone')).ok).toBe(true);
      expect(await s.list()).toEqual({ ok: true, value: [] });
    });
  });
}

/** `make` gives the phone's or the page's clock; `wait` lets real time pass (a fake can move itself). */
export function clockContract(name: string, make: Make<Clock>, wait: (ms: number) => Promise<void>) {
  describe(`${name} reads clocks as Clock must`, () => {
    test('readings are whole and finite, the zone in minutes', async () => {
      const r = (await make()).read();
      for (const n of [r.uptime, r.wall, r.zone]) expect(Number.isFinite(n)).toBe(true);
      expect(r.uptime).toBeGreaterThanOrEqual(0);
      expect(Math.abs(r.zone)).toBeLessThanOrEqual(14 * 60);
      expect(r.boots === null || Number.isInteger(r.boots)).toBe(true);
    });

    test('the start-up clock never goes back, and the boot count stays the same while running', async () => {
      const c = await make();
      const first = c.read();
      await wait(20);
      const second = c.read();
      // A timer can wake a little early: what matters is that the clock moved with real time.
      expect(second.uptime - first.uptime).toBeGreaterThanOrEqual(15);
      expect(second.boots).toBe(first.boots);
    });
  });
}

/** `placement` names a placement the adapter knows, in its test mode. */
export function adsContract(name: string, make: Make<Ads>, placement: string) {
  describe(`${name} shows ads as Ads must`, () => {
    test('show answers a result, and a reward carries a new id each time', async () => {
      const ads = await make();
      const ids = new Set<string>();
      for (let i = 0; i < 2; i++) {
        if (!(await ads.ready(placement))) continue;
        const r = await ads.show(placement);
        isResult(r);
        if (r.ok && r.value.kind === 'rewarded') {
          expect(r.value.rewardId).not.toBe('');
          expect(ids.has(r.value.rewardId)).toBe(false);
          ids.add(r.value.rewardId);
        }
      }
    });
  });
}

/** `productId` is a product of the adapter's test catalog. */
export function purchasesContract(name: string, make: Make<Purchases>, productId: string) {
  describe(`${name} sells as Purchases must`, () => {
    test('the catalog holds the test product with a price', async () => {
      const r = await (await make()).products();
      isResult(r);
      if (r.ok) expect(r.value.find((p) => p.id === productId)?.price).toMatch(/\d/);
    });

    test('an unknown product is refused, without throwing', async () => {
      const r = await (await make()).buy('no_such_product_anywhere');
      isResult(r);
      expect(r.ok).toBe(false);
    });

    test('a purchase that went through is among what the player owns', async () => {
      const p = await make();
      const bought = await p.buy(productId);
      isResult(bought);
      if (!bought.ok) return; // cancelled in the store's own test screen
      expect(['pending', 'bought']).toContain(bought.value.state);
      const owned = await p.owned();
      if (owned.ok) expect(owned.value.map((o) => o.token)).toContain(bought.value.token);
    });

    test('a listener can be stopped', async () => {
      const stop = (await make()).onChange(() => undefined);
      expect(() => stop()).not.toThrow();
    });
  });
}

export function statsContract(name: string, make: Make<Stats>) {
  describe(`${name} counts as Stats must`, () => {
    test('a well named event is taken, a badly named one refused', async () => {
      const s = await make();
      expect(s.log('level_up', { station: 'soup', level: 3, first: true }).ok).toBe(true);
      const bad = s.log('Level Up');
      expect(bad.ok || bad.why).toBe('bad name');
      const badKey = s.log('level_up', { 'Station Name': 'soup' });
      expect(badKey.ok || badKey.why).toBe('bad name');
    });
  });
}

export function crashesContract(name: string, make: Make<Crashes>) {
  describe(`${name} reports as Crashes must`, () => {
    test('whatever was thrown can be recorded, without throwing', async () => {
      const c = await make();
      const loop: Record<string, unknown> = {};
      loop.self = loop;
      const hostile = { toString: () => { throw new Error('no'); } };
      for (const thrown of [new Error('boom'), 'text', null, undefined, 42, loop, hostile]) isResult(c.record(thrown, 'contract'));
      isResult(c.note('opened the shop'));
    });
  });
}

export function remoteSettingsContract(name: string, make: Make<RemoteSettings>) {
  describe(`${name} fetches as RemoteSettings must`, () => {
    test('a fetch answers a result; a file comes with the server time', async () => {
      const r = await (await make()).fetch();
      isResult(r);
      if (r.ok) {
        expect(typeof r.value.text).toBe('string');
        expect(Number.isFinite(r.value.serverTime)).toBe(true);
      }
    });
  });
}

export function feedbackContract(name: string, make: Make<Feedback>) {
  describe(`${name} takes reports as Feedback must`, () => {
    test('a report waits in the queue until it is sent', async () => {
      const f = await make();
      const before = await f.waiting();
      const r = await f.send({ text: 'The soup button is hard to reach.', version: '0.1.0' });
      expect(r).toEqual({ ok: true, value: before + 1 });
      const flushed = await f.flush();
      isResult(flushed);
      expect(await f.waiting()).toBe(flushed.ok ? flushed.value.waiting : before + 1);
    });

    test('a report too long is refused', async () => {
      const r = await (await make()).send({ text: 'x'.repeat(100_000), version: '0.1.0' });
      expect(r.ok || r.why).toBe('too long');
    });
  });
}

export function boardContract(name: string, make: Make<Board>) {
  describe(`${name} ranks as Board must`, () => {
    test('top answers at most the rows asked for, with the server time', async () => {
      const r = await (await make()).top(5);
      isResult(r);
      if (r.ok) {
        expect(r.value.rows.length).toBeLessThanOrEqual(5);
        expect(Number.isFinite(r.value.serverTime)).toBe(true);
      }
    });
  });
}

export function consentContract(name: string, make: Make<Consent>) {
  describe(`${name} asks as Consent must`, () => {
    test('status and ask answer one of the three answers', async () => {
      const c = await make();
      expect(['yes', 'no', 'not asked']).toContain(c.status());
      const r = await c.ask();
      isResult(r);
      if (r.ok) {
        expect(['yes', 'no', 'not asked']).toContain(r.value);
        expect(c.status()).toBe(r.value);
      }
    });
  });
}
