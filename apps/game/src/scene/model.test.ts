import { data } from '@leftover-lane/data';
import { num } from '@leftover-lane/num';
import { type Action, apply, levelOf, newGame, type State, step } from '@leftover-lane/rules';
import { describe, expect, test } from 'vitest';
import { Loop } from '../loop.ts';
import { along } from './layout.ts';
import { KitchenScene, loadOf, type Options, tempo } from './model.ts';

const FULL: Options = { motion: 'full', light: false };
const LESS: Options = { motion: 'less', light: false };
const FRAME = 1000 / 60;

const doAll = (s: State, ...actions: Action[]) =>
  actions.reduce((now, a) => {
    const { state, refused } = apply(now, a, data);
    expect(refused, JSON.stringify(a)).toBeUndefined();
    return state;
  }, s);
const rich = (): State => ({ ...newGame(data, 1), coins: num(1e30) });
const buy = (id: string, amount: 1 | 10 = 10): Action => ({ type: 'buy station', id, amount });
/** `levels` levels of a dish, ten at a time. */
const levels = (id: string, count: number): Action[] => Array.from({ length: count / 10 }, () => buy(id));
/** Toast, soup and roast, with the roast's leftovers going to the fridge and back as toast. */
const three = () => step(doAll(rich(), buy('toast'), buy('soup'), buy('roast')), 3000, data);
/** A seeded chance, so that the small moments come at the same time in every run. */
function seeded(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

/** Plays `seconds` of the game at 60 frames a second, with the scene watching. */
function play(state: State, seconds: number, options = FULL, scene = new KitchenScene(data, seeded())) {
  const loop = new Loop(state, data, [(s, f, ms) => scene.update(s, f, ms, options)]);
  for (let i = 0; i < seconds * 60; i++) loop.advance(FRAME);
  return { scene, loop };
}

describe('what passes between the stations is really there', () => {
  test('a portion goes from Prep to Cook to Serve and out', () => {
    const scene = new KitchenScene(data, seeded());
    const loop = new Loop(three(), data, [(s, f, ms) => scene.update(s, f, ms, FULL)]);
    const seen = new Map<number, string[]>();
    for (let i = 0; i < 60 * 8; i++) {
      loop.advance(FRAME);
      for (const p of scene.pieces) {
        if (p.kind !== 'portion') continue;
        const legs = seen.get(p.id) ?? [];
        const leg = p.legs[p.leg]!;
        if (legs.at(-1) !== leg) legs.push(leg);
        seen.set(p.id, legs);
      }
    }
    const whole = [...seen.values()].filter((legs) => legs.length === 3);
    expect(whole.length).toBeGreaterThan(5);
    for (const legs of whole) expect(legs).toEqual(['prep', 'cook', 'serve']);
  });

  test('a leftover goes back to the fridge, and from it to the dish that uses it', () => {
    const scene = new KitchenScene(data, seeded());
    const loop = new Loop(three(), data, [(s, f, ms) => scene.update(s, f, ms, FULL)]);
    const leftovers = new Map<number, (typeof scene.pieces)[number]>();
    for (let i = 0; i < 60 * 20; i++) {
      loop.advance(FRAME);
      for (const p of scene.pieces) if (p.kind === 'leftover') leftovers.set(p.id, p);
    }
    const all = [...leftovers.values()];
    expect(all.some((p) => p.dish === 'roast' && p.legs[0] === 'fridge')).toBe(true);
    expect(all.some((p) => p.dish === 'roast' && p.legs[0] === 'back' && p.into === 'toast')).toBe(true);
    // Soup is made to order: none of it goes to the fridge.
    expect(all.some((p) => p.dish === 'soup')).toBe(false);
  });

  test('the pieces carry what the rules made, no more', () => {
    const { scene, loop } = play(three(), 30);
    const made = loop.flow.toast!.made * 30;
    // What was sent can't be more than what the rules made in that time, and very little waits.
    const sent = scene.sent['toast:made'] ?? 0;
    expect(sent).toBeLessThanOrEqual(made + 1e-9);
    expect(sent).toBeGreaterThan(made - 2);
  });

  test('an empty kitchen has nothing on the way, and its cooks are idle', () => {
    const { scene } = play(newGame(data, 1), 3);
    expect(scene.pieces).toEqual([]);
    expect(scene.cooks.every((c) => c.pose === 'idle' || c.pose === 'nap')).toBe(true);
  });
});

describe('speed', () => {
  test('each milestone of a step plays 20% faster, never past 1.8 times', () => {
    expect(tempo(data.scene, 0)).toBe(1);
    expect(tempo(data.scene, 2)).toBeCloseTo(1.2);
    expect(tempo(data.scene, 4)).toBeCloseTo(1.44);
    expect(tempo(data.scene, 7)).toBeCloseTo(1.728);
    for (const level of [10, 15, 50, 500, 1e6]) expect(tempo(data.scene, level)).toBe(1.8);
  });

  test('no leg plays faster than 1.8 times its first speed, whatever the levels', () => {
    const scene = new KitchenScene(data, seeded());
    const strong: State = { ...three(), steps: { prep: 999, cook: 999, serve: 999 } };
    const base = data.scene.handOver;
    expect(scene.duration(strong, 'prep')).toBeCloseTo(base.prep / 1.8);
    expect(scene.duration(strong, 'cook')).toBeCloseTo(base.cook / 1.8);
    expect(scene.duration(strong, 'serve')).toBeCloseTo(base.serve / 1.8);
    expect(scene.duration(strong, 'fridge')).toBeCloseTo(base.fridge / 1.8);
  });

  test('past the top speed, trays get fuller, then come more hands', () => {
    expect(loadOf(data.scene, 0)).toEqual({ portions: 1, hands: 1 });
    expect(loadOf(data.scene, 2)).toEqual({ portions: 2, hands: 1 });
    expect(loadOf(data.scene, 6)).toEqual({ portions: 3, hands: 2 });
    const strong = step(doAll(rich(), ...['toast', 'soup', 'roast'].flatMap((id) => levels(id, 100))), 3000, data);
    const { scene } = play(strong, 5);
    expect(scene.pieces.some((p) => p.fullness >= 3)).toBe(true);
    // A strong kitchen looks busy, not emptier.
    expect(scene.pieces.filter((p) => p.kind === 'portion').length).toBeGreaterThan(3);
    expect(scene.cooks.every((c) => c.hands === 2)).toBe(true);
  });

  test('small moments play at normal speed, however fast the line is', () => {
    const fast: State = { ...three(), steps: { prep: 999, cook: 999, serve: 999 } };
    const scene = new KitchenScene(data, seeded());
    const loop = new Loop(fast, data, [(s, f, ms) => scene.update(s, f, ms, FULL)]);
    // Play until a moment starts, then check that it lasts as long as its row says, and is still on just before.
    let started: { id: string; start: number; ms: number } | null = null;
    for (let i = 0; i < 60 * 600 && !started; i++) {
      loop.advance(FRAME);
      started = scene.moment && { ...scene.moment };
    }
    expect(started).not.toBeNull();
    const row = data.scene.moments.list.find((m) => m.id === started!.id)!;
    expect(started!.ms).toBe(row.ms);
    while (scene.now + FRAME < started!.start + row.ms) loop.advance(FRAME);
    expect(scene.moment?.id).toBe(started!.id);
  });
});

describe('the cooks act on each other', () => {
  test('the slowest step is worried, and the cook next to it helps', () => {
    // Cook is the slowest: prep and serve are faster.
    const s: State = { ...three(), steps: { prep: 3, cook: 0, serve: 3 } };
    const { scene } = play(s, 12);
    const cook = scene.cooks.find((c) => c.step === 'cook')!;
    expect(cook.worried).toBe(true);
    expect(scene.cooks.filter((c) => c.worried)).toHaveLength(1);
    const helped = new Set<string>();
    const loop = new Loop(s, data, [(st, f, ms) => {
      scene.update(st, f, ms, FULL);
      if (scene.helping) helped.add(`${scene.cooks[scene.helping.cook]!.step}:${scene.helping.id}`);
    }]);
    for (let i = 0; i < 60 * 20; i++) loop.advance(FRAME);
    expect([...helped].every((h) => h.startsWith('serve:'))).toBe(true);
    expect(helped.size).toBeGreaterThan(1);
  });

  test('a new dish makes everyone jump, and its ticket turns from ink to colour', () => {
    const scene = new KitchenScene(data, seeded());
    const loop = new Loop(doAll(rich(), buy('toast')), data, [(s, f, ms) => scene.update(s, f, ms, FULL)]);
    loop.advance(FRAME);
    expect(scene.colour.toast).toBe(1); // already open at the first look
    expect(scene.colour.soup).toBe(0); // still ink
    loop.act(buy('soup', 1));
    loop.advance(FRAME);
    expect(scene.cooks.every((c) => c.pose === 'jump')).toBe(true);
    expect(scene.colour.soup).toBeGreaterThan(0);
    expect(scene.colour.soup).toBeLessThan(1);
    for (let i = 0; i < 120; i++) loop.advance(FRAME);
    expect(scene.colour.soup).toBe(1);
  });

  test('a milestone is a high five that travels down the line', () => {
    const scene = new KitchenScene(data, seeded());
    const loop = new Loop(doAll(rich(), buy('toast', 1)), data, [(s, f, ms) => scene.update(s, f, ms, FULL)]);
    loop.advance(FRAME);
    loop.act({ type: 'buy station', id: 'toast', amount: 'milestone' });
    loop.advance(FRAME);
    expect(scene.cooks.map((c) => c.pose)).toEqual(['high-five', 'work', 'work']);
    for (let i = 0; i < 18; i++) loop.advance(FRAME);
    expect(scene.cooks.map((c) => c.pose)).toEqual(['high-five', 'high-five', 'work']);
  });

  test('"less movement" keeps the handing over and stops the rest', () => {
    const s: State = { ...three(), steps: { prep: 3, cook: 0, serve: 3 } };
    const scene = new KitchenScene(data, seeded());
    const loop = new Loop(s, data, [(st, f, ms) => scene.update(st, f, ms, LESS)]);
    const poses = new Set<string>();
    for (let i = 0; i < 60 * 200; i++) {
      loop.advance(FRAME);
      for (const c of scene.cooks) poses.add(c.pose);
      if (i === 60) loop.act(buy('pie', 10));
    }
    expect(scene.pieces.length).toBeGreaterThan(0);
    expect([...poses].sort()).toEqual(['wait', 'work']);
    expect(scene.moment).toBeNull();
    expect(scene.helping).toBeNull();
  });
});

describe('limits', () => {
  /** Every dish of the first place, strong, with fast steps. */
  const strongest = () => {
    const ids = data.stations.stations.slice(0, data.stations.tour.dishes).map((s) => s.id);
    const s = doAll(rich(), ...ids.flatMap((id) => levels(id, 200)));
    return { ...step(s, 3000, data), steps: { prep: 40, cook: 40, serve: 40 } };
  };

  test('a new place starts with an empty counter', () => {
    const { scene } = play(three(), 5);
    expect(scene.pieces.length).toBeGreaterThan(0);
    scene.update({ ...newGame(data, 1), place: 1 }, {}, 16, FULL);
    expect(scene.pieces).toEqual([]);
  });

  test('a strong kitchen stays under 150 moving pieces, and fewer on a slow phone', () => {
    for (const [options, most] of [[FULL, 150], [{ ...FULL, light: true }, data.scene.pieces.light]] as const) {
      const scene = new KitchenScene(data, seeded());
      const loop = new Loop(strongest(), data, [(s, f, ms) => {
        scene.update(s, f, ms, options);
        expect(scene.moving()).toBeLessThanOrEqual(most);
      }]);
      for (let i = 0; i < 60 * 30; i++) loop.advance(FRAME);
      expect(scene.pieces.length).toBeGreaterThan(0);
    }
  });

  test('when more is made than can be shown, pieces carry more and nothing is lost', () => {
    // A made-up flow of 500 portions a second for the toast, far past what the line can show.
    const flow = { toast: { made: 500, kept: 0, taken: {} } };
    const state = doAll(rich(), buy('toast'));
    for (const options of [FULL, { ...FULL, light: true }]) {
      const scene = new KitchenScene(data, seeded());
      for (let i = 0; i < 60 * 20; i++) {
        scene.update(state, flow, FRAME, options);
        expect(scene.moving()).toBeLessThanOrEqual(options.light ? data.scene.pieces.light : data.scene.pieces.max);
      }
      const sent = scene.sent['toast:made'] ?? 0;
      expect(sent).toBeLessThanOrEqual(500 * 20 + 1e-6);
      expect(sent).toBeGreaterThan(500 * 20 - 500); // what waits is never more than a second's worth
      expect(Math.max(...scene.pieces.map((p) => p.portions))).toBeGreaterThan(1);
      expect(scene.pieces.length).toBeGreaterThan(4);
    }
  });

  test('pieces on the same way never sit on top of each other, and every dish is seen', () => {
    for (const steps of [{}, { prep: 999, cook: 0, serve: 999 }, { prep: 0, cook: 999, serve: 0 }, { prep: 999, cook: 999, serve: 999 }]) {
      const scene = new KitchenScene(data, seeded());
      const seen = new Set<string>();
      let nearest = Infinity;
      const loop = new Loop({ ...strongest(), steps }, data, [(s, f, ms) => {
        scene.update(s, f, ms, FULL);
        const line = scene.pieces.filter((p) => p.kind === 'portion').map((p) => ({ dish: p.dish, ...along(p.legs[p.leg]!, p.t) }));
        for (const a of line) {
          seen.add(a.dish);
          for (const b of line) if (a !== b) nearest = Math.min(nearest, Math.hypot(a.x - b.x, a.y - b.y));
        }
      }]);
      for (let i = 0; i < 60 * 20; i++) loop.advance(FRAME);
      expect(nearest, JSON.stringify(steps)).toBeGreaterThan(18); // a piece is about 24 wide: at most a corner behind the next
      expect([...seen].sort()).toEqual(data.scene.dishes.map((d) => d.id).filter((id) => levelOf(loop.state.stations, id) > 0).sort());
    }
  });

  test('a frame of a strong kitchen costs the scene well under a millisecond here', () => {
    const scene = new KitchenScene(data, seeded());
    const loop = new Loop(strongest(), data, [(s, f, ms) => scene.update(s, f, ms, FULL)]);
    for (let i = 0; i < 600; i++) loop.advance(FRAME);
    const state = loop.state;
    const flow = loop.flow;
    const start = performance.now();
    for (let i = 0; i < 1000; i++) scene.update(state, flow, FRAME, FULL);
    expect((performance.now() - start) / 1000).toBeLessThan(1);
  });
});

describe('the scene only watches', () => {
  /** Freezes everything inside, so that any write throws. */
  function deepFreeze<T>(x: T): T {
    if (typeof x === 'object' && x !== null && !Object.isFrozen(x)) {
      Object.freeze(x);
      for (const v of Object.values(x)) deepFreeze(v);
    }
    return x;
  }

  test('the rules give the same game with the scene on, off or at "less movement"', () => {
    const run = (watch: 'off' | 'full' | 'less') => {
      const scene = new KitchenScene(data, seeded());
      const loop = new Loop(three(), data, watch === 'off' ? [] : [(s, f, ms) => scene.update(deepFreeze(s), deepFreeze(f), ms, watch === 'full' ? FULL : LESS)]);
      for (let i = 0; i < 60 * 120; i++) {
        loop.advance(FRAME + (i % 7)); // uneven frames, as on a phone
        if (i === 600) loop.act(buy('pie', 10));
        if (i === 1200) loop.act({ type: 'buy step', id: 'cook' });
      }
      return JSON.stringify(loop.state);
    };
    const off = run('off');
    expect(run('full')).toBe(off);
    expect(run('less')).toBe(off);
  });

  test('the loop gives the rules whole ticks, and loses no time between frames', () => {
    const loop = new Loop(three(), data);
    const start = loop.state.ticks;
    for (let i = 0; i < 1000; i++) loop.advance(37);
    expect(loop.state.ticks - start).toBe(370);
  });
});
