// Where saved games live on the phone: the last three good copies, each written whole or not at all.
import { decode, encode, type Saved } from './format.ts';

/** What this needs from the phone's files. The storage service has it (packages/services). */
export type Files = {
  list(): Promise<string[]>;
  read(name: string): Promise<string>;
  /** Done only once the text is on the disk itself, not in a memory that a power cut empties. */
  write(name: string, text: string): Promise<void>;
  /** Gives a file its final name in one go, replacing one of that name: it is there whole, or not there. */
  rename(from: string, to: string): Promise<void>;
  remove(name: string): Promise<void>;
};

export type Loaded =
  | { kind: 'none' }
  /** `lost` is how many newer copies could not be read. */
  | { kind: 'ok'; lost: number; saved: Saved }
  /** There are copies and none can be read. Nothing is saved until the player chooses to start again (startAgain), and the copies are kept. */
  | { kind: 'broken'; why: string }
  /** Written by a newer version of the game: nothing is saved over it. */
  | { kind: 'newer'; format: number };

/** `broken`: the copies can't be read and the player hasn't chosen to start again. `changed`: something else saved since load(), so load again. */
export type Kept = { ok: true } | { ok: false; why: 'not loaded' | 'broken' | 'newer' | 'changed' | 'failed'; message: string };

export const COPIES = 3;
const NAME = /^save-(\d{8,})\.json$/;
/** A copy that couldn't be read when the player started again: kept out of the way, never removed, never read as the game. */
const KEPT = /^kept-save-(\d{8,})(?:-\d+)?\.json$/;
const nameOf = (n: number) => `save-${String(n).padStart(8, '0')}.json`;
/** The first free name for a copy put aside: one already kept is never replaced (an older build may have reused its number). */
const keptOf = (n: number, taken: string[]) => {
  let name = `kept-${nameOf(n)}`;
  for (let i = 2; taken.includes(name); i++) name = `kept-${nameOf(n).replace('.json', `-${i}.json`)}`;
  return name;
};

export type Store = {
  load(): Promise<Loaded>;
  save(saved: Saved): Promise<Kept>;
  /**
   * After a `broken` load, the player chose a new game. The copies that couldn't be read are renamed to kept-save-N.json,
   * out of reach of the cleaning, for a later screen or a later version. `started`: save() works again. `not broken`: the
   * latest load() didn't answer `broken` (another load came between), so show what it answered. `failed`: a copy couldn't
   * be moved aside and nothing is saved; try again, or load again.
   */
  startAgain(): Promise<'started' | 'not broken' | 'failed'>;
};

// Two stores on the same files (two tabs, two copies of the app) are found before each write, not prevented:
// a lock in the storage service closes that gap (WO-10).
export function openStore(files: Files): Store {
  /** The copies known to be good, the oldest first. Undefined until load() has looked. Only these are ever removed. */
  let good: number[] | undefined;
  /** The copies that load() could not read, newest first. */
  let unreadable: number[] = [];
  let last = 0;
  /** The highest `time.highestTimeSeen` of the copies read and the games saved: every save writes at least this. */
  let highest = 0;
  let newer = false;
  let broken = false;
  let queue: Promise<unknown> = Promise.resolve();
  /** One thing at a time, in the order asked. */
  const inTurn = <T>(work: () => Promise<T>): Promise<T> => {
    const result = queue.then(work);
    queue = result.catch(() => undefined);
    return result;
  };

  const matching = (names: string[], pattern: RegExp) => names.flatMap((n) => Number(pattern.exec(n)?.[1] ?? NaN) || []).sort((a, b) => a - b);
  const numbers = async () => matching(await files.list(), NAME);
  const changedSince = async () => (await numbers()).some((n) => n > last);

  async function load(): Promise<Loaded> {
    const names = await files.list();
    const all = matching(names, NAME);
    // A kept copy's number is never given again, so that nothing is ever renamed over it.
    last = Math.max(all.at(-1) ?? 0, matching(names, KEPT).at(-1) ?? 0);
    unreadable = [];
    newer = false;
    broken = false;
    const fine: number[] = [];
    let best: { kind: 'ok'; lost: number; saved: Saved } | undefined;
    let tooNew: number | undefined;
    let why = '';
    let lost = 0;
    for (const n of all.reverse()) {
      let read;
      try {
        // A read can fail for a moment: it is tried once more before an older copy is taken.
        read = decode(await files.read(nameOf(n)).catch(() => files.read(nameOf(n))));
      } catch (e) {
        read = { kind: 'broken' as const, why: String(e) };
      }
      if (read.kind === 'ok') {
        fine.unshift(n);
        highest = Math.max(highest, read.saved.time.highestTimeSeen);
        best ??= { kind: 'ok', lost, saved: read.saved };
      } else if (read.kind === 'newer') {
        // Only when the newest copy that reads is of a newer version: an older one doesn't hide a game this version wrote after it.
        if (!best) tooNew ??= read.format;
      } else {
        unreadable.push(n);
        why ||= read.why;
        if (!best) lost++;
      }
    }
    good = fine;
    if (tooNew !== undefined) {
      newer = true;
      return { kind: 'newer', format: tooNew };
    }
    if (best) return best;
    if (all.length === 0) return { kind: 'none' };
    broken = true;
    return { kind: 'broken', why };
  }

  async function save(saved: Saved): Promise<Kept> {
    if (!good) return { ok: false, why: 'not loaded', message: 'Look for a saved game before writing one.' };
    if (newer) return { ok: false, why: 'newer', message: 'A newer version of the game wrote the last copy.' };
    if (broken) return { ok: false, why: 'broken', message: 'The earlier copies could not be read, and the player has not chosen to start again.' };
    const changed: Kept = { ok: false, why: 'changed', message: 'Something else saved a game since this one was opened.' };
    highest = Math.max(highest, saved.time.highestTimeSeen);
    const text = encode({ ...saved, time: { ...saved.time, highestTimeSeen: highest } });
    const number = last + 1;
    const final = nameOf(number);
    let renaming = false;
    try {
      if (await changedSince()) return changed;
      const draft = `${final}.part`;
      await files.write(draft, text);
      // Read back before it counts: a full disk can keep only the start.
      if ((await files.read(draft)) !== text || decode(text).kind !== 'ok') return { ok: false, why: 'failed', message: 'The copy did not read back as it was written.' };
      if (await changedSince()) {
        // Another store saved meanwhile: this draft will never be a copy, so it doesn't stay behind.
        await files.remove(draft).catch(() => undefined);
        return changed;
      }
      renaming = true;
      await files.rename(draft, final);
    } catch (e) {
      // Once a rename was tried, its number is taken, whatever came of it: the next save takes the one after.
      if (renaming) last = number;
      // A rename can take effect and still report an error: then the copy is there, and it counts.
      const there = renaming && (await files.read(final).then((t) => t === text, () => false));
      if (!there) {
        await files.remove(`${final}.part`).catch(() => undefined); // a full disk is the likely cause: free the space
        return { ok: false, why: 'failed', message: String(e) };
      }
    }
    last = number;
    good.push(number);
    // The older good copies go only now, behind three good ones, each on its own: one that won't go doesn't keep the others.
    // A copy that could not be read is never removed: a passing read error, or a later version, may open it. startAgain() moves such
    // copies aside, so that the next start doesn't take them for old copies of the new game.
    for (const n of good.slice(0, -COPIES)) {
      try {
        await files.remove(nameOf(n));
        good = good.filter((x) => x !== n);
      } catch {
        // Too many copies is no harm: the next save tries again.
      }
    }
    return { ok: true };
  }

  async function startAgain(): Promise<'started' | 'not broken' | 'failed'> {
    if (!broken) return 'not broken';
    for (const n of [...unreadable]) {
      try {
        const names = await files.list();
        // Already moved, by a rename that worked but reported an error.
        if (!names.includes(nameOf(n))) {
          unreadable = unreadable.filter((x) => x !== n);
          continue;
        }
        await files.rename(nameOf(n), keptOf(n, names));
        unreadable = unreadable.filter((x) => x !== n);
      } catch {
        return 'failed'; // Still broken: nothing is saved while a copy that can't be read could later be cleaned away.
      }
    }
    broken = false;
    return 'started';
  }

  return {
    load: () => inTurn(load),
    save: (saved) => inTurn(() => save(saved)),
    startAgain: () => inTurn(startAgain),
  };
}
