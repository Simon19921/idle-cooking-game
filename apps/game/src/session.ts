// The saved game while it is played: where the game starts from, what time away gave, and saving often enough that closing the page
// at any moment loses nothing (WO-13). Time follows the clock rules of docs/ARCHITECTURE.md#game-time; the game itself changes only in `rules`.
import type { Data } from '@leftover-lane/data';
import { add, type Num, ZERO } from '@leftover-lane/num';
import { away, newGame, type State } from '@leftover-lane/rules';
import { type Loaded, openStore, type Saved, type Store } from '@leftover-lane/save';
import { advance, type Clock, heardServer, payOnWallClock, type Reading, resume, type Storage, throwingFiles, type TimeMark } from '@leftover-lane/services';

/**
 * How often the game is saved while it is played, in milliseconds. Hiding or closing the page saves at once, so this only bounds
 * what a crash of the browser or the phone can take: a few seconds of play. A save is a few kilobytes, and Web Storage takes it at once.
 */
export const SAVE_EVERY_MS = 5_000;
/** Time away on coming back to the page is told to the player only from this long; shorter, it is paid without a word. */
export const TELL_AWAY_FROM_MS = 60_000;
const HOUR = 3_600_000;
/** No dish cooks by itself yet, so time away earns nothing. */
const idle = (s: State) => Object.values(s.stations).every((level) => !level);
/**
 * What the kitchen makes in this time away. Worked out from an empty purse and oven, as a very large purse would swallow it, and with
 * what still waits in the oven (the Rise rule), which the purse alone would miss.
 */
function gain(before: State, ms: number, data: Data): Num {
  const after = away({ ...before, coins: ZERO, oven: ZERO }, ms, data);
  return add(after.coins, after.oven);
}

/** What time away gave: `paid` milliseconds turned into `coins`, and `held` milliseconds waiting for a time check (rule 4). `idle`: no dish cooked by itself. */
export type Away = { coins: Num; paid: number; held: number; idle: boolean };

/**
 * What the player must know about saving, or null when all is well.
 * - `broken`: the saved copies can't be read. A new game is played and nothing is saved until the player says to (startAgain).
 * - `start failed`: startAgain could not put the old copies aside, so nothing is saved yet; it can be tried again.
 * - `newer`: a newer version of the game wrote the last copy. Nothing is saved over it.
 * - `not saving`: a write failed, the saved games couldn't be looked at, or there is no storage at all. Saving goes on trying, except without storage.
 * - `reloaded`: another window saved this game, so it was loaded again and goes on from there.
 * - `older copy`: the newest copies couldn't be read and an older one was loaded.
 * - `found`: the saved games couldn't be looked at when the page opened, and now could: the saved game goes on from there.
 */
export type Problem = 'broken' | 'start failed' | 'newer' | 'not saving' | 'reloaded' | 'older copy' | 'found' | null;

/** The game as the session sees it: the Loop. */
export type Game = { readonly state: Readonly<State>; replace(state: State): void };

/** What one save did. `same`: nothing changed since the last one, so nothing was written. `off`: this session doesn't save. */
export type Outcome = 'saved' | 'same' | 'off' | 'refused';

export type Session = {
  /** The game to start the Loop with. */
  readonly start: State;
  /** What the player hasn't seen yet of time away: at start, then on coming back to the page. Null once seen. */
  readonly away: Away | null;
  readonly problem: Problem;
  /** From now on, saves take the game's state from here. */
  play(game: Game): void;
  /** Saves now. Saves never overlap: one asked while another runs waits for it, and several asked meanwhile become one. */
  save(): Promise<Outcome>;
  /** After `broken`: the player keeps the new game, and the copies that couldn't be read are put aside (packages/save). */
  startAgain(): Promise<'started' | 'not broken' | 'failed'>;
  /** The page is hidden or closed: saves, and time stops counting as play. */
  hide(): Promise<Outcome>;
  /** The page shows again: the time it was hidden is paid as time away, then saved. */
  show(): Promise<Outcome>;
  /** The page stood still this long without being hidden, more than a frame may bring (FrameClock): paid as time away, then saved. */
  missed(ms: number): Promise<Outcome>;
  /** The player read the away earnings, or a problem that needs no answer. */
  seen(): void;
  /**
   * An answer from the server carried its time (rule 3): held time is paid as far as that time confirms it, then saved.
   * Every online service calls this with the time of each answer (the testers' board first, WO-29).
   */
  heard(serverTime: number): Promise<Outcome>;
};

type Start = {
  /** Null where the browser gives no storage at all: the game is played without saving. */
  storage: Storage | null;
  clock: Clock;
  data: Data;
  /** Browser test version only: time between two visits is paid on the wall clock's word. The real app never sets it, and its clock refuses it. */
  payClosedPage?: boolean;
  /** The chance of a new game; any number will do. */
  seed: number;
};

/** Opens the saved game, or a new one, and pays the time away. Never throws: a storage that fails gives a game that isn't saved. */
export async function startSession({ storage, clock, data, payClosedPage = false, seed }: Start): Promise<Session> {
  const cap = data.stations.offlineCapHours * HOUR;
  const comeBack = (saved: TimeMark, now: Reading) => {
    const r = resume(saved, now, cap);
    return payClosedPage && r.paid === 0 ? payOnWallClock(r.mark, now, cap) : r;
  };
  const store: Store | null = storage && openStore(throwingFiles(storage));
  let loaded: Loaded | 'unavailable' = 'unavailable';
  try {
    if (store) loaded = await store.load();
  } catch {
    // A list that failed: there may be a game there that couldn't be seen, so nothing may be written over it in this visit.
    loaded = 'unavailable';
  }

  const reading = clock.read();
  let base: Saved | undefined = loaded !== 'unavailable' && loaded.kind === 'ok' ? loaded.saved : undefined;
  let mark: TimeMark;
  let start: State;
  let told: Away | null = null;
  let problem: Problem = null;
  if (base) {
    const r = comeBack(base.time, reading);
    mark = r.mark;
    start = away(base.state, r.paid, data);
    told = r.paid >= TELL_AWAY_FROM_MS || mark.held > 0 ? { coins: gain(base.state, r.paid, data), paid: r.paid, held: mark.held, idle: idle(base.state) } : null;
    if (loaded !== 'unavailable' && loaded.kind === 'ok' && loaded.lost > 0) problem = 'older copy';
  } else {
    mark = resume(null, reading, cap).mark;
    start = newGame(data, seed);
    problem = loaded === 'unavailable' ? 'not saving' : loaded.kind === 'broken' ? 'broken' : loaded.kind === 'newer' ? 'newer' : null;
  }
  /** Saving is possible: a store that could look at its files. One that couldn't at the start looks again before each save. */
  let saving = store !== null && loaded !== 'unavailable';
  const createdAt = base?.createdAt ?? Math.floor(mark.highestTimeSeen);

  let game: Game | undefined;
  const current = (): State => (game?.state ?? start) as State;
  let playing = true;
  /** What the last save wrote, to skip a save that would write the same. */
  let written: { state: Readonly<State>; mark: TimeMark } | undefined;

  /** Gives time away to the game, and tells the player from a minute on. */
  function pay(ms: number, tellFrom = TELL_AWAY_FROM_MS) {
    const paid = Math.min(ms, cap);
    if (paid <= 0) return;
    const before = current();
    const after = away(before, paid, data);
    if (game) game.replace(after);
    else start = after;
    if (paid >= tellFrom) told = { coins: gain(before, paid, data), paid, held: mark.held, idle: idle(before) };
  }
  /** Moves the mark to now. Gives the time away in it: what the phone slept, in the browser test version. */
  function moveMark(): { elapsed: number; slept: number } {
    const now = clock.read();
    const moved = advance(mark, now);
    const r = payClosedPage ? payOnWallClock(moved.mark, now, cap) : { mark: moved.mark, paid: 0 };
    mark = r.mark;
    return { elapsed: moved.elapsed, slept: r.paid };
  }

  async function reload() {
    if (!store) return;
    let again: Loaded;
    try {
      again = await store.load();
    } catch {
      problem = 'not saving';
      return;
    }
    if (again.kind === 'ok') {
      const r = comeBack(again.saved.time, clock.read());
      base = again.saved;
      mark = r.mark;
      const state = away(again.saved.state, r.paid, data);
      if (game) game.replace(state);
      else start = state;
      written = undefined;
      problem = 'reloaded';
    } else if (again.kind === 'none') {
      // The other window's copies are gone: this game is the only one, and the next save keeps it.
      written = undefined;
    } else {
      problem = again.kind;
    }
  }

  /** The files couldn't be looked at when the page opened: looks again, and goes on from a saved game found there. */
  async function lookAgain(): Promise<boolean> {
    if (!store) return false;
    let again: Loaded;
    try {
      again = await store.load();
    } catch {
      return false;
    }
    saving = true;
    if (again.kind === 'ok') {
      const r = comeBack(again.saved.time, clock.read());
      base = again.saved;
      mark = r.mark;
      const state = away(again.saved.state, r.paid, data);
      if (game) game.replace(state);
      else start = state;
      written = undefined;
      problem = 'found';
    } else if (again.kind === 'none') {
      if (problem === 'not saving') problem = null;
    } else {
      problem = again.kind;
    }
    return true;
  }

  async function once(): Promise<Outcome> {
    if (!store) return 'off';
    if (!saving && !(await lookAgain())) return 'off';
    // A phone can sleep without telling the page it was hidden.
    if (playing) pay(moveMark().slept);
    const state = current();
    if (written && written.state === state && written.mark === mark) return 'same';
    const time = mark;
    let kept;
    try {
      kept = await store.save({ ...base, state, createdAt, savedAt: Math.floor(time.highestTimeSeen), time });
    } catch {
      kept = { ok: false as const, why: 'failed' as const };
    }
    if (kept.ok) {
      written = { state, mark: time };
      if (problem === 'not saving') problem = null;
      return 'saved';
    }
    if (kept.why === 'changed') await reload();
    else if (kept.why === 'broken' || kept.why === 'newer') problem = problem === 'start failed' ? problem : kept.why;
    else problem = 'not saving';
    return 'refused';
  }

  let running: Promise<Outcome> | undefined;
  let waiting: Promise<Outcome> | undefined;
  const run = (): Promise<Outcome> => {
    const p = once().catch((): Outcome => 'refused');
    running = p;
    void p.then(() => {
      if (running === p) running = undefined;
    });
    return p;
  };
  function save(): Promise<Outcome> {
    if (waiting) return waiting;
    if (!running) return run();
    waiting = running.then(() => {
      waiting = undefined;
      return run();
    });
    return waiting;
  }

  const session: Session = {
    get start() {
      return start;
    },
    get away() {
      return told;
    },
    get problem() {
      return problem;
    },
    play(g) {
      game = g;
    },
    save,
    async startAgain() {
      if (!store || !saving) return 'failed';
      let answer: 'started' | 'not broken' | 'failed';
      try {
        answer = await store.startAgain();
      } catch {
        answer = 'failed';
      }
      if (answer === 'started') {
        problem = null;
        await save();
      } else if (answer === 'not broken') {
        await reload();
      } else {
        problem = 'start failed';
      }
      return answer;
    },
    hide() {
      // The mark moves to this moment now, not when the save gets its turn: hidden time is not play.
      if (playing) mark = advance(mark, clock.read()).mark;
      playing = false;
      return save();
    },
    show() {
      if (playing) return save();
      playing = true;
      const back = moveMark();
      pay(back.elapsed + back.slept);
      return save();
    },
    missed(ms) {
      if (playing) pay(ms);
      return save();
    },
    seen() {
      told = null;
      if (problem === 'reloaded' || problem === 'older copy' || problem === 'found') problem = null;
    },
    heard(serverTime) {
      // Hidden, the mark waits for show(): moving it here would take the hidden time away from the player.
      if (!playing) return save();
      const r = heardServer(mark, clock.read(), serverTime);
      mark = r.mark;
      if (r.paid > 0) {
        pay(r.paid, 0);
      } else if (told) {
        told = { ...told, held: 0 };
      }
      return save();
    },
  };

  // The first save keeps the new time mark at once: held time, and the latest time seen, are then never counted twice.
  await save();
  return session;
}

type Listener = (e: Event) => void;
type Target = { addEventListener(type: string, listener: Listener): void; removeEventListener(type: string, listener: Listener): void };
/** The page's window and document, or fakes of them in tests. */
type Page = {
  win: Target & { setInterval(work: () => void, ms: number): number; clearInterval(id: number): void };
  doc: Target & { readonly visibilityState: string };
};

/** Saves on an interval while the page shows, and at once when it hides or closes. Gives a function that stops watching. */
export function watchPage(session: Pick<Session, 'save' | 'hide' | 'show'>, { win, doc }: Page, every = SAVE_EVERY_MS): () => void {
  const visibility = () => void (doc.visibilityState === 'hidden' ? session.hide() : session.show());
  const hide = () => void session.hide();
  const back = (e: Event) => {
    // A page kept by the browser for going back comes back without a visibility change.
    if ((e as Event & { persisted?: boolean }).persisted) void session.show();
  };
  doc.addEventListener('visibilitychange', visibility);
  win.addEventListener('pagehide', hide);
  win.addEventListener('pageshow', back);
  const timer = win.setInterval(() => {
    // Hidden, the game stands still and nothing changes: its time waits to be paid on return (show).
    if (doc.visibilityState !== 'hidden') void session.save();
  }, every);
  return () => {
    doc.removeEventListener('visibilitychange', visibility);
    win.removeEventListener('pagehide', hide);
    win.removeEventListener('pageshow', back);
    win.clearInterval(timer);
  };
}
