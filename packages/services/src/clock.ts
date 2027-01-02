// Time. The owner's rule (docs/ARCHITECTURE.md#game-time): changing the phone's time or time zone never moves game time forward or back.
// The Clock service only reads clocks. The functions below turn readings into the game's time; `rules` never reads a clock.

export type Reading = {
  /** Milliseconds since the phone started: counts deep sleep and nobody can set it (Android `SystemClock.elapsedRealtime`, K-TECH-20). In a browser, since the page opened. */
  uptime: number;
  /** How many times the phone has started (K-TECH-21); `null` where it can't be known, as in a browser. */
  boots: number | null;
  /** The wall clock in UTC milliseconds: the player can set it, so it is a last resort. */
  wall: number;
  /** Minutes east of UTC: only for showing dates, never for game time. */
  zone: number;
};

/** Reading clocks can't fail, so it answers a reading and not a result. */
export interface Clock {
  read(): Reading;
}

/** What the game keeps of time, in each save (WO-07 stores it). */
export type TimeMark = {
  /** The game's "now" at the mark, UTC milliseconds. Never lowered, so turning the clock back gives nothing. */
  highestTimeSeen: number;
  /** The start-up clock and the boot count at the mark. */
  uptime: number;
  boots: number | null;
  /** The latest server time heard since the phone started, with the start-up clock at that moment. */
  server: { time: number; uptime: number } | null;
  /** Time away that only the wall clock vouches for, waiting for a time check; already within the away cap. */
  held: number;
  /** The game's "now" when the held time began, and what was paid since then: the server's time is checked against both. */
  heldSince: number | null;
  paidSinceHeld: number;
};

/** How far apart the wall clock and the server may be before statistics count `clock_moved` (rule 6). */
export const CLOCK_MOVED_MS = 5 * 60_000;

const sameRun = (mark: TimeMark, r: Reading) => mark.boots === r.boots && r.uptime >= mark.uptime;

/** The game's "now" while it runs: from the server's time when one was heard, otherwise from the last mark; both move with the start-up clock only. */
export function gameNow(mark: TimeMark, r: Reading): number {
  if (!sameRun(mark, r)) return mark.highestTimeSeen;
  const byMark = mark.highestTimeSeen + (r.uptime - mark.uptime);
  return mark.server ? Math.max(byMark, mark.server.time + (r.uptime - mark.server.uptime)) : byMark;
}

/**
 * When the game starts or comes back to the front. `paid` is the time away to give `rules.away` now; `cap` is the away cap of the data.
 * - Phone not restarted: the start-up clock says how long, whatever the wall clock says (rule 2).
 * - Restarted, or a new visit in a browser: the wall clock, counted from when the held time began, and only held (rule 4).
 *   The game's "now" waits at the last trusted time until the start-up clock or the server moves it.
 */
export function resume(saved: TimeMark | null, r: Reading, cap: number): { mark: TimeMark; paid: number } {
  if (!saved) {
    return { mark: { highestTimeSeen: r.wall, uptime: r.uptime, boots: r.boots, server: null, held: 0, heldSince: null, paidSinceHeld: 0 }, paid: 0 };
  }
  if (saved.boots !== null && sameRun(saved, r)) {
    const away = r.uptime - saved.uptime;
    const mark = advance(saved, r).mark;
    return { mark, paid: Math.min(away, Math.max(0, cap)) };
  }
  // The wall clock only says how much is held, never what the game's "now" is: a clock that was ahead at one start would
  // otherwise keep the game's time in the future, and every later absence would pay nothing (rule 1, never moved forward).
  // What it claims is counted from when the held time began, minus what was paid since, so starting again never counts it twice.
  const heldSince = saved.heldSince ?? saved.highestTimeSeen;
  const claimed = Math.max(0, r.wall - heldSince - saved.paidSinceHeld);
  return {
    mark: {
      highestTimeSeen: saved.highestTimeSeen,
      uptime: r.uptime,
      boots: r.boots,
      server: null,
      held: Math.min(Math.max(0, cap), Math.max(saved.held, claimed)),
      heldSince,
      paidSinceHeld: saved.paidSinceHeld,
    },
    paid: 0,
  };
}

/** From how far behind the wall clock the game's "now" counts as a phone asleep; less waits, as a clock is often corrected by seconds. */
export const ASLEEP_FROM_MS = 60_000;

/**
 * Browser test version only: pays time on the wall clock's word (the owner's yes, 2027-01-02, docs/DECISIONS.md). `mark` is up to date
 * with `r`, from resume() or advance(). It pays the held time of a closed page, and the time a phone slept with the page open: the
 * page's own clock sleeps too, so the game's "now" falls behind the wall clock.
 * A phone that counts its starts is refused, whatever the caller says: in the real app, moving the clock never gives anything.
 * The game's "now" moves to the wall clock, so the same hours are never paid twice, and a clock turned back pays nothing.
 */
export function payOnWallClock(mark: TimeMark, r: Reading, cap: number): { mark: TimeMark; paid: number } {
  if (r.boots !== null || mark.boots !== null) return { mark, paid: 0 };
  const asleep = r.wall - mark.highestTimeSeen;
  const owed = mark.held > 0 ? mark.held : asleep >= ASLEEP_FROM_MS ? asleep : 0;
  if (owed <= 0) return { mark, paid: 0 };
  return { mark: { ...mark, highestTimeSeen: Math.max(mark.highestTimeSeen, r.wall), held: 0, heldSince: null, paidSinceHeld: 0 }, paid: Math.min(owed, Math.max(0, cap)) };
}

/** While the game runs: the milliseconds to give `rules.step` since the last mark, and the new mark. The wall clock plays no part (rule 1). */
export function advance(mark: TimeMark, r: Reading): { mark: TimeMark; elapsed: number } {
  if (!sameRun(mark, r)) return { mark, elapsed: 0 }; // a restart goes through resume()
  const elapsed = r.uptime - mark.uptime;
  return {
    mark: {
      ...mark,
      highestTimeSeen: Math.max(mark.highestTimeSeen + elapsed, gameNow(mark, r)),
      uptime: r.uptime,
      paidSinceHeld: mark.heldSince === null ? 0 : mark.paidSinceHeld + elapsed,
    },
    elapsed,
  };
}

/**
 * An answer from the server carried its time (rule 3). Held time is paid as far as the server's time confirms it, the rest is dropped (rule 4).
 * `clockMoved`: the wall clock is more than 5 minutes off; count it in statistics, never punish it (rule 6).
 */
export function heardServer(mark: TimeMark, r: Reading, serverTime: number): { mark: TimeMark; paid: number; clockMoved: boolean } {
  const now = advance(mark, r).mark;
  const confirmed = now.heldSince === null ? 0 : Math.max(0, serverTime - now.heldSince - now.paidSinceHeld);
  return {
    mark: {
      highestTimeSeen: Math.max(now.highestTimeSeen, serverTime),
      uptime: r.uptime,
      boots: r.boots,
      server: { time: serverTime, uptime: r.uptime },
      held: 0,
      heldSince: null,
      paidSinceHeld: 0,
    },
    paid: Math.min(now.held, confirmed),
    clockMoved: Math.abs(r.wall - serverTime) > CLOCK_MOVED_MS,
  };
}

/** A phone whose clocks move only when the test says so. `trueTime` is the real time, which a fake server answers. */
export class FakeClock implements Clock {
  trueTime: number;
  private uptime = 0;
  private boots: number | null;
  private wall: number;
  private zone: number;

  /** `browser`: no boot count, as in a web page. The default start is 2027-01-18, the first day of version 0.1. */
  constructor({ start = 1_800_230_400_000, zone = -300, browser = false }: { start?: number; zone?: number; browser?: boolean } = {}) {
    this.trueTime = start;
    this.wall = start;
    this.zone = zone;
    this.boots = browser ? null : 1;
  }

  read(): Reading {
    return { uptime: this.uptime, boots: this.boots, wall: this.wall, zone: this.zone };
  }

  /** Time passes, game open or closed: every clock moves together. */
  advance(ms: number): void {
    this.uptime += ms;
    this.wall += ms;
    this.trueTime += ms;
  }

  /** The player sets the phone's time, forward or back. */
  moveWall(ms: number): void {
    this.wall += ms;
  }

  /** The player changes the time zone (minutes east of UTC). */
  setZone(minutes: number): void {
    this.zone = minutes;
  }

  /** The phone is switched off for `offMs`, then on; in a browser, the page is closed and opened again. */
  restart(offMs = 0): void {
    this.trueTime += offMs;
    this.wall += offMs;
    this.uptime = 0;
    if (this.boots !== null) this.boots += 1;
  }
}
