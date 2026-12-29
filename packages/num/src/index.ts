// Large numbers. The only file that knows break_eternity.js: everything else uses the functions below.
import Decimal from 'break_eternity.js';

/** A number of any size. It never changes: every function gives a new one. */
export type Num = Pick<Decimal, 'sign' | 'layer' | 'mag'> & { readonly __num: never };

const of = (d: Decimal): Num => {
  if (!Number.isFinite(d.mag) || !Number.isFinite(d.layer)) throw new RangeError('A calculation gave no finite number.');
  return d as unknown as Num;
};
const big = (n: Num | number): Decimal => (typeof n === 'number' ? new Decimal(n) : (n as unknown as Decimal));

/** From an ordinary number. */
export const num = (n: number): Num => of(new Decimal(n));
export const ZERO = num(0);
export const ONE = num(1);

export const add = (a: Num | number, b: Num | number): Num => of(Decimal.add(big(a), big(b)));
export const sub = (a: Num | number, b: Num | number): Num => of(Decimal.sub(big(a), big(b)));
export const mul = (a: Num | number, b: Num | number): Num => of(Decimal.mul(big(a), big(b)));
export const div = (a: Num | number, b: Num | number): Num => {
  if (big(b).sign === 0) throw new RangeError('A division by zero.'); // the library answers 0
  return of(Decimal.div(big(a), big(b)));
};
export const pow = (a: Num | number, b: Num | number): Num => of(Decimal.pow(big(a), big(b)));
export const sqrt = (a: Num | number): Num => of(Decimal.sqrt(big(a)));
export const floor = (a: Num | number): Num => of(Decimal.floor(big(a)));
export const max = (a: Num | number, b: Num | number): Num => of(Decimal.max(big(a), big(b)));
export const min = (a: Num | number, b: Num | number): Num => of(Decimal.min(big(a), big(b)));

/** Below 0 when a is smaller, 0 when equal, above 0 when a is larger. */
export const compare = (a: Num | number, b: Num | number): number => Decimal.cmp(big(a), big(b));
export const atLeast = (a: Num | number, b: Num | number): boolean => compare(a, b) >= 0;

/** An ordinary number, or Infinity past 1.8e308: only for drawing and ratios. */
export const toNumber = (a: Num): number => big(a).toNumber();
/** The number of digits before the point, minus one: 3 for 1,000. */
export const exponent = (a: Num): number => (big(a).sign === 0 ? 0 : Math.floor(big(a).abs().log10().toNumber()));

/**
 * For saved games: exactly the same number comes back.
 * An ordinary number is written as it is; "e400.25" is 10 to the power 400.25, and "ee400.25" is 10 to the power of that.
 */
export function toText(a: Num): string {
  const text = 'e'.repeat(a.layer) + String(a.mag);
  return a.sign < 0 ? `-${text}` : text;
}

const TEXT = /^(-?)(e{0,5})(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)$/;

/** Reads what toText wrote. Anything else is undefined, never a guess. */
export function parse(text: string): Num | undefined {
  const [, minus, layers, digits] = TEXT.exec(text) ?? [];
  if (minus === undefined || layers === undefined || digits === undefined) return undefined;
  const mag = Number(digits);
  if (!Number.isFinite(mag) || (layers === '' && mag < 0)) return undefined;
  const sign = layers === '' && mag === 0 ? 0 : minus === '-' ? -1 : 1;
  const d = Decimal.fromComponents(sign, layers.length, mag);
  return d.layer === layers.length && d.mag === mag ? of(d) : undefined;
}
