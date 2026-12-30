// The owner's rule on game time (docs/ARCHITECTURE.md#game-time), proved with the fake clock: the acceptance of WO-09.
import { describe, expect, test } from 'vitest';
import { advance, FakeClock, gameNow, heardServer, resume, type TimeMark } from './clock.ts';
import { createFakes } from './index.ts';

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const CAP = 12 * HOUR;

/** A game that opens, plays and saves, as the app will. */
function game(clock: FakeClock, saved: TimeMark | null = null) {
  const opened = resume(saved, clock.read(), CAP);
  let mark = opened.mark;
  let played = 0;
  return {
    paid: opened.paid,
    get mark() {
      return mark;
    },
    get played() {
      return played;
    },
    /** One frame of the game loop. */
    frame() {
      const r = advance(mark, clock.read());
      mark = r.mark;
      played += r.elapsed;
    },
    server() {
      const r = heardServer(mark, clock.read(), clock.trueTime);
      mark = r.mark;
      return r;
    },
    /** The mark goes through the save as text, and comes back the same. */
    save(): TimeMark {
      this.frame();
      return JSON.parse(JSON.stringify(mark));
    },
  };
}

const changes = [
  ['the wall clock a day forward', (c: FakeClock) => c.moveWall(DAY)],
  ['the wall clock a day back', (c: FakeClock) => c.moveWall(-DAY)],
  ['the time zone', (c: FakeClock) => c.setZone(9 * 60)],
] as const;

describe('changing the phone time never moves game time', () => {
  test.each(changes)('while playing: %s changes game time by 0 ms', (_, change) => {
    const { clock } = createFakes();
    const g = game(clock);
    const start = gameNow(g.mark, clock.read());
    clock.advance(HOUR);
    g.frame();
    change(clock);
    clock.advance(HOUR);
    g.frame();
    expect(g.played).toBe(2 * HOUR);
    expect(gameNow(g.mark, clock.read())).toBe(start + 2 * HOUR);
  });

  test.each(changes)('between two starts without a restart: %s changes game time by 0 ms', (_, change) => {
    const { clock } = createFakes();
    const saved = game(clock).save();
    clock.advance(3 * HOUR);
    change(clock);
    const g = game(clock, saved);
    expect(g.paid).toBe(3 * HOUR);
    expect(g.mark.held).toBe(0);
    expect(gameNow(g.mark, clock.read())).toBe(saved.highestTimeSeen + 3 * HOUR);
  });

  test('time away without a restart is paid at once, up to the cap', () => {
    const { clock } = createFakes();
    const saved = game(clock).save();
    clock.advance(2 * DAY);
    expect(game(clock, saved).paid).toBe(CAP);
  });
});

describe('after a restart offline, time away waits for the server', () => {
  test('the time is held, then paid as far as the server confirms', () => {
    const { clock } = createFakes();
    const saved = game(clock).save();
    clock.restart(6 * HOUR);
    const g = game(clock, saved);
    expect(g.paid).toBe(0);
    expect(g.mark.held).toBe(6 * HOUR);
    clock.advance(MIN);
    g.frame();
    expect(g.server().paid).toBe(6 * HOUR);
    expect(g.mark.held).toBe(0);
  });

  test('a wall clock moved forward before the restart is held but not paid', () => {
    const { clock } = createFakes();
    const saved = game(clock).save();
    clock.moveWall(DAY);
    clock.restart(6 * HOUR);
    const g = game(clock, saved);
    expect(g.mark.held).toBe(CAP); // what the wall clock claims, within the cap
    const heard = g.server();
    expect(heard.paid).toBe(6 * HOUR);
    expect(heard.clockMoved).toBe(true);
  });

  test('time played after the restart, before the server answers, is not paid twice', () => {
    const { clock } = createFakes();
    const saved = game(clock).save();
    clock.moveWall(DAY);
    clock.restart(6 * HOUR);
    const g = game(clock, saved);
    clock.advance(30 * MIN);
    g.frame();
    expect(g.played).toBe(30 * MIN);
    expect(g.server().paid).toBe(6 * HOUR);
  });

  test('a wall clock moved back gives nothing, takes nothing, and lowers nothing', () => {
    const { clock } = createFakes();
    const saved = game(clock).save();
    clock.moveWall(-DAY);
    clock.restart(HOUR);
    const g = game(clock, saved);
    expect(g.paid).toBe(0);
    expect(g.mark.held).toBe(0);
    expect(g.mark.highestTimeSeen).toBe(saved.highestTimeSeen);
    expect(g.server().paid).toBe(0);
  });

  test('held time survives a save and a start without a restart, and is paid once', () => {
    const { clock } = createFakes();
    const first = game(clock).save();
    clock.restart(5 * HOUR);
    const second = game(clock, first);
    const kept = second.save();
    expect(kept.held).toBe(5 * HOUR);
    clock.advance(HOUR);
    const third = game(clock, kept);
    expect(third.paid).toBe(HOUR);
    expect(third.mark.held).toBe(5 * HOUR);
    expect(third.server().paid).toBe(5 * HOUR);
    expect(third.server().paid).toBe(0);
  });

  test('two restarts in a row add up, within the cap', () => {
    const { clock } = createFakes();
    const first = game(clock).save();
    clock.restart(5 * HOUR);
    const second = game(clock, first).save();
    clock.restart(10 * HOUR);
    const third = game(clock, second);
    expect(third.mark.held).toBe(CAP);
    expect(third.server().paid).toBe(CAP);
  });

  test('a wall clock that was ahead at one start, then put right, takes nothing from later absences', () => {
    const { clock } = createFakes();
    const first = game(clock).save();
    clock.moveWall(365 * DAY);
    clock.restart(0);
    const ahead = game(clock, first);
    expect(ahead.paid).toBe(0);
    // The game's "now" stays where trusted time put it: a year ahead would push event dates and daily rewards a year early.
    expect(gameNow(ahead.mark, clock.read())).toBe(clock.trueTime);
    expect(ahead.server().paid).toBe(0);
    const fixed = ahead.save();
    clock.moveWall(-365 * DAY);
    clock.restart(8 * HOUR);
    const night = game(clock, fixed);
    expect(night.mark.held).toBe(8 * HOUR);
    expect(night.server().paid).toBe(8 * HOUR);
  });

  test('starting again and again without a server never counts the same hours twice', () => {
    const browser = new FakeClock({ browser: true });
    let saved = game(browser).save();
    for (let i = 0; i < 3; i++) {
      browser.restart(HOUR);
      saved = game(browser, saved).save();
    }
    expect(saved.held).toBe(3 * HOUR);
  });

  test('in a browser, every new visit is held the same way', () => {
    const browser = new FakeClock({ browser: true });
    const saved = game(browser).save();
    browser.restart(3 * HOUR);
    const g = game(browser, saved);
    expect(g.paid).toBe(0);
    expect(g.mark.held).toBe(3 * HOUR);
    expect(g.server().paid).toBe(3 * HOUR);
  });
});

describe('online, the server time is the game time', () => {
  test('once heard, now follows the server and the start-up clock, not the wall clock', () => {
    const { clock } = createFakes();
    clock.moveWall(-2 * HOUR); // the phone was wrong from the start
    const g = game(clock);
    const heard = g.server();
    expect(heard.clockMoved).toBe(true);
    clock.advance(HOUR);
    clock.moveWall(DAY);
    expect(gameNow(g.mark, clock.read())).toBe(clock.trueTime);
  });

  test('a wall clock within 5 minutes is not counted as moved', () => {
    const { clock } = createFakes();
    clock.moveWall(4 * MIN);
    expect(game(clock).server().clockMoved).toBe(false);
  });

  test('highestTimeSeen never goes down, whatever the clocks do', () => {
    const { clock } = createFakes();
    let saved = game(clock).save();
    const steps: [() => void, boolean][] = [
      [() => clock.advance(HOUR), false],
      [() => clock.moveWall(-DAY), false],
      [() => clock.restart(HOUR), false],
      [() => clock.moveWall(3 * DAY), true],
      [() => clock.restart(0), false],
      [() => clock.setZone(-600), true],
    ];
    for (const [step, online] of steps) {
      step();
      const g = game(clock, saved);
      if (online) g.server();
      const next = g.save();
      expect(next.highestTimeSeen).toBeGreaterThanOrEqual(saved.highestTimeSeen);
      saved = next;
    }
  });
});
