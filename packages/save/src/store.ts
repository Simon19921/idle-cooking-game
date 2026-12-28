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
  /** There are copies and none can be read. Nothing is saved until the player chooses to start again (startAgain), and the copies stay. */
  | { kind: 'broken'; why: string }
  /** Written by a newer version of the game: nothing is saved over it. */
  | { kind: 'newer'; format: number };

/** `broken`: the copies can't be read and the player hasn't chosen to start again. `changed`: something else saved since load(), so load again. */
export type Kept = { ok: true } | { ok: false; why: 'not loaded' | 'broken' | 'newer' | 'changed' | 'failed'; message: string };

export const COPIES = 3;
const NAME = /^save-(\d{8,})\.json$/;
const nameOf = (n: number) => `save-${String(n).padStart(8, '0')}.json`;

export type Store = {
  load(): Promise<Loaded>;
  save(saved: Saved): Promise<Kept>;
  /** After a `broken` load, the player chose a new game: save() works again. The copies that can't be read are kept. */
  startAgain(): void;
};

// Two stores on the same files (two tabs, two copies of the app) are found before each write, not prevented:
// a lock in the storage service closes that gap (WO-10).
export function openStore(files: Files): Store {
  /** The copies known to be good, the oldest first. Undefined until load() has looked. Only these are ever removed. */
  let good: number[] | undefined;
  let last = 0;
  let newer = false;
  let broken = false;
  let queue: Promise<unknown> = Promise.resolve();
  /** One thing at a time, in the order asked. */
  const inTurn = <T>(work: () => Promise<T>): Promise<T> => {
    const result = queue.then(work);
    queue = result.catch(() => undefined);
    return result;
  };

  const numbers = async () => (await files.list()).flatMap((n) => Number(NAME.exec(n)?.[1] ?? NaN) || []).sort((a, b) => a - b);
  const changedSince = async () => (await numbers()).some((n) => n > last);

  async function load(): Promise<Loaded> {
    const all = await numbers();
    last = all.at(-1) ?? 0;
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
        read = decode(await files.read(nameOf(n)));
      } catch (e) {
        read = { kind: 'broken' as const, why: String(e) };
      }
      if (read.kind === 'ok') {
        fine.unshift(n);
        best ??= { kind: 'ok', lost, saved: read.saved };
      } else if (read.kind === 'newer') tooNew ??= read.format;
      else {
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
    const text = encode(saved);
    const number = last + 1;
    const final = nameOf(number);
    try {
      if (await changedSince()) return changed;
      const draft = `${final}.part`;
      await files.write(draft, text);
      // Read back before it counts: a full disk can keep only the start.
      if ((await files.read(draft)) !== text || decode(text).kind !== 'ok') return { ok: false, why: 'failed', message: 'The copy did not read back as it was written.' };
      if (await changedSince()) return changed;
      await files.rename(draft, final);
    } catch (e) {
      // A rename can take effect and still report an error: then the copy is there, and it counts.
      const there = await files.read(final).then((t) => t === text, () => false);
      if (!there) return { ok: false, why: 'failed', message: String(e) };
    }
    last = number;
    good.push(number);
    // The older good copies go only now, behind three good ones, each on its own: one that won't go doesn't keep the others.
    // A copy that could not be read is never removed: a passing read error, or a later version, may open it.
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

  return {
    load: () => inTurn(load),
    save: (saved) => inTurn(() => save(saved)),
    startAgain: () => {
      broken = false;
    },
  };
}
