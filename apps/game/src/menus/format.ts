// Numbers and texts for the menus, in the player's language. The words come from the strings table.
import type { Data, Language } from '@leftover-lane/data';
import { div, exponent, type Num, pow, toNumber } from '@leftover-lane/num';

export type Words = {
  /** The text of a key, with each `{name}` replaced. A missing key shows as itself, so a test can find it. */
  (key: string, values?: Record<string, string | number>): string;
  /** Whether the table has this key. */
  has(key: string): boolean;
  readonly language: Language;
};

/** French keeps a space before these signs: one that never breaks a line, so that no line starts with a colon. */
const spaced = (text: string) => text.replace(/ (?=[:;!?%»])/g, '\u00a0');

export function wordsFor(data: Data, language: Language): Words {
  const say = (key: string, values: Record<string, string | number> = {}) =>
    spaced(data.strings[key]?.[language] ?? key).replace(/\{(\w+)\}/g, (all, name: string) => (Object.hasOwn(values, name) ? String(values[name]) : all));
  return Object.assign(say, { has: (key: string) => Object.hasOwn(data.strings, key), language });
}

/** Cut, never rounded up: the screen never shows a coin more than there is. */
const cut = (n: number, digits: number) => Math.floor(n * 10 ** digits + 1e-9) / 10 ** digits;

/** A number short enough for a button: 0.25, 37.5, 512, 12.3K, then 1.23e18 once the table has no more letters. */
export function amount(n: Num, words: Words): string {
  const point = (text: string) => text.replace('.', words('num.point'));
  const e = exponent(n);
  if (e < 3) {
    const v = Math.max(0, toNumber(n));
    return point(String(cut(v, v < 10 ? 2 : v < 100 ? 1 : 0)));
  }
  const group = e - (e % 3);
  const m = toNumber(div(n, pow(10, group)));
  // A hair under the next group still reads 999 of this one, never 1000.
  const short = point(String(Math.min(999, cut(m, m < 10 ? 2 : m < 100 ? 1 : 0))));
  if (words.has(`num.e${group}`)) return short + words(`num.e${group}`);
  const lead = toNumber(div(n, pow(10, e)));
  return `${point(Math.min(9.99, cut(lead, 2)).toFixed(2))}e${e}`;
}
