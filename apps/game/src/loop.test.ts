// The time a frame gives the game comes from the page's clock, not from the drawing library's capped frame time.
import { data } from '@leftover-lane/data';
import { num } from '@leftover-lane/num';
import { apply, newGame, step } from '@leftover-lane/rules';
import { expect, test } from 'vitest';
import { FrameClock, Loop } from './loop.ts';

test('slow frames lose no game time: five frames of 400 ms play two seconds', () => {
  const s = apply({ ...newGame(data, 1), coins: num(1e6) }, { type: 'buy station', id: 'toast', amount: 10 }, data).state;
  const loop = new Loop(s, data);
  const frames = new FrameClock();
  let now = 1000;
  frames.reset(now);
  for (let i = 0; i < 5; i++) loop.advance(frames.take((now += 400)));
  expect(loop.state).toEqual(step(s, 20, data));
});

test('the first frame gives nothing, and a reset leaves out the time before it', () => {
  const frames = new FrameClock();
  expect(frames.take(5000)).toBe(0);
  expect(frames.take(5016)).toBe(16);
  frames.reset(3_605_016); // the page showed again after an hour: the session pays that hour
  expect(frames.take(3_605_032)).toBe(16);
});

test('a clock that went back gives nothing, and no frame brings more than the longest', () => {
  const frames = new FrameClock(1000);
  frames.reset(10_000);
  expect(frames.take(9_000)).toBe(0);
  expect(frames.take(60_000)).toBe(1000);
});
