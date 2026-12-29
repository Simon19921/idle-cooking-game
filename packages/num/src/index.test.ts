import { expect, test } from 'vitest';
import { add, atLeast, compare, div, exponent, floor, mul, num, parse, pow, sqrt, sub, toNumber, toText, ZERO } from './index.ts';

/** The same "random" numbers at each run. */
function* seeded(seed: number) {
  for (;;) {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32;
    yield seed / 2 ** 32;
  }
}

test('10,000 random numbers come back exactly from their text', () => {
  const next = seeded(7);
  const random = () => next.next().value as number;
  let past308 = 0;
  for (let i = 0; i < 10_000; i++) {
    const size = i % 4;
    const plain = num((random() - 0.5) * 10 ** (random() * 20 - 5));
    const n = size === 0 ? plain : size === 1 ? num(Math.floor(random() * 1e15)) : mul(pow(10, random() * 10 ** (size * 2)), random() < 0.5 ? 1 : -1);
    if (exponent(n) > 308) past308++;
    const back = parse(toText(n));
    expect([back?.sign, back?.layer, back?.mag]).toEqual([n.sign, n.layer, n.mag]);
  }
  expect(past308).toBeGreaterThan(1000);
});

test('numbers past 10^308 are added, compared and divided', () => {
  const huge = pow(10, 400);
  expect(exponent(mul(huge, huge))).toBe(800);
  expect(compare(add(huge, huge), huge)).toBeGreaterThan(0);
  expect(toNumber(div(mul(huge, 3), huge))).toBeCloseTo(3, 9);
  expect(exponent(sqrt(huge))).toBe(200);
  expect(toNumber(huge)).toBe(Infinity);
  expect(parse(toText(huge))).toEqual(huge);
});

test('small sums are exact', () => {
  expect(toNumber(sub(add(num(100), 23), 23))).toBe(100);
  expect(toNumber(floor(7.9))).toBe(7);
  expect(atLeast(5, 5)).toBe(true);
  expect(toText(ZERO)).toBe('0');
  expect(toText(num(-12.5))).toBe('-12.5');
});

test('a result that is no number is an error, not a silent zero', () => {
  expect(() => div(1, 0)).toThrow('zero');
  expect(() => num(NaN)).toThrow('finite');
  expect(() => num(Infinity)).toThrow('finite');
  expect(() => sqrt(-1)).toThrow('finite');
});

test.each(['', 'NaN', 'Infinity', '1,000', ' 5', '5 ', '0x10', 'e', 'eeeeee5', '--5', '1e999', 'e5'])('the text "%s" is refused', (text) => {
  expect(parse(text)).toBeUndefined();
});
