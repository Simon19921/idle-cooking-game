// The pace the design asks for, and whether a run keeps to it (WO-08).
import type { Run } from './play.ts';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export type Measure = 'second dish' | 'first clean-out' | 'each later place';
export type Target = { readonly measure: Measure; readonly player: string; readonly from: number; readonly to: number; readonly source: string };

/** From half to twice a time of the design's pace table, which was found with the first simulation. */
const around = (measure: Measure, player: string, seconds: number): Target => ({
  measure,
  player,
  from: seconds / 2,
  to: seconds * 2,
  source: 'the design pace table, from half to twice',
});

export const TARGETS: readonly Target[] = [
  around('second dish', 'light', 86),
  around('second dish', 'normal', 72),
  around('second dish', 'keen', 51),
  // The plan's gate for version 0.5 and WO-20: the light and the normal player leave the first place after 1.5 to 4 days.
  { measure: 'first clean-out', player: 'light', from: 1.5 * DAY, to: 4 * DAY, source: 'the plan, version 0.5' },
  { measure: 'first clean-out', player: 'normal', from: 1.5 * DAY, to: 4 * DAY, source: 'the plan, version 0.5' },
  around('first clean-out', 'keen', 37 * HOUR),
  around('each later place', 'light', 3.6 * DAY),
  around('each later place', 'normal', 42 * HOUR),
  around('each later place', 'keen', 27 * HOUR),
];

/** What a run measured: one time, or the shortest and longest of several. Undefined when it never happened. */
export function measure(run: Run, what: Measure, secondDish: string): { low: number; high: number } | undefined {
  if (what === 'second dish') {
    const t = run.dishes[secondDish];
    return t === undefined ? undefined : { low: t, high: t };
  }
  const first = run.cleanOuts[0];
  if (what === 'first clean-out') return first === undefined ? undefined : { low: first, high: first };
  const lengths = run.cleanOuts.slice(1).map((t, i) => t - (run.cleanOuts[i] ?? 0));
  return lengths.length === 0 ? undefined : { low: Math.min(...lengths), high: Math.max(...lengths) };
}

export type Verdict = Target & { readonly seen: { low: number; high: number } | undefined; readonly ok: boolean };

export function judge(runs: readonly Run[], secondDish: string, targets: readonly Target[] = TARGETS): Verdict[] {
  return targets.map((t) => {
    const run = runs.find((r) => r.player === t.player);
    const seen = run && measure(run, t.measure, secondDish);
    return { ...t, seen, ok: seen !== undefined && seen.low >= t.from && seen.high <= t.to };
  });
}

/** A time as a player would say it. */
export function time(seconds: number): string {
  if (seconds < 90) return `${Math.round(seconds)} s`;
  if (seconds < 90 * MINUTE) return `${Math.round(seconds / MINUTE)} min`;
  if (seconds < 2 * DAY) return `${Math.round(seconds / HOUR)} h`;
  return `${(seconds / DAY).toFixed(1)} days`;
}

const span = (x: { low: number; high: number }) => (x.low === x.high ? time(x.low) : `${time(x.low)} to ${time(x.high)}`);

/** The result table, in Markdown. */
export function table(verdicts: readonly Verdict[], days: number): string {
  const rows = verdicts.map((v) => `| ${v.measure} | ${v.player} | ${v.seen ? span(v.seen) : `not within ${days} days`} | ${time(v.from)} to ${time(v.to)} | ${v.ok ? 'yes' : '**no**'} |`);
  return ['| What | Player | Robot player | Target | Kept |', '|---|---|---|---|---|', ...rows].join('\n');
}
