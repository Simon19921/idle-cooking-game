// Where saved games live on the phone: the last three good copies, each written whole or not at all.
import { decode, encode, type Saved } from './format.ts';

/** What this needs from the phone's files. The storage service has it (packages/services). */
export type Files = {
  list(): Promise<string[]>;
  read(name: string): Promise<string>;
  write(name: string, text: string): Promise<void>;
  /** Gives a file its final name in one go: it is there whole, or not there. */
  rename(from: string, to: string): Promise<void>;
  remove(name: string): Promise<void>;
};

export type Loaded =
  | { kind: 'none' }
  /** `lost` is how many newer copies could not be read. */
  | { kind: 'ok'; lost: number; saved: Saved }
  | { kind: 'broken'; why: string }
  /** Written by a newer version of the game: nothing is saved over it. */
  | { kind: 'newer'; format: number };

export type Kept = { ok: true } | { ok: false; why: 'not loaded' | 'newer' | 'failed'; message: string };

export const COPIES = 3;
const NAME = /^save-(\d{8,})\.json$/;
const nameOf = (n: number) => `save-${String(n).padStart(8, '0')}.json`;

export type Store = { load(): Promise<Loaded>; save(saved: Saved): Promise<Kept> };

export function openStore(files: Files): Store {
  /** The copies known to be good, the oldest first. Undefined until load() has looked. */
  let good: number[] | undefined;
  let last = 0;
  let newer = false;
  let queue: Promise<unknown> = Promise.resolve();
  /** One thing at a time, in the order asked. */
  const inTurn = <T>(work: () => Promise<T>): Promise<T> => {
    const result = queue.then(work);
    queue = result.catch(() => undefined);
    return result;
  };

  const numbers = async () => (await files.list()).flatMap((n) => Number(NAME.exec(n)?.[1] ?? NaN) || []).sort((a, b) => a - b);

  async function load(): Promise<Loaded> {
    const all = await numbers();
    last = all.at(-1) ?? 0;
    newer = false;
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
    return best ?? (all.length > 0 ? { kind: 'broken', why } : { kind: 'none' });
  }

  async function save(saved: Saved): Promise<Kept> {
    if (!good) return { ok: false, why: 'not loaded', message: 'Look for a saved game before writing one.' };
    if (newer) return { ok: false, why: 'newer', message: 'A newer version of the game wrote the last copy.' };
    const text = encode(saved);
    const number = last + 1;
    try {
      const draft = `${nameOf(number)}.part`;
      await files.write(draft, text);
      // Read back before it counts: a full disk can keep only the start.
      if ((await files.read(draft)) !== text || decode(text).kind !== 'ok') return { ok: false, why: 'failed', message: 'The copy did not read back as it was written.' };
      await files.rename(draft, nameOf(number));
    } catch (e) {
      return { ok: false, why: 'failed', message: String(e) };
    }
    last = number;
    good.push(number);
    // The older ones go only now, and only behind three good copies.
    const oldest = good.slice(-COPIES)[0] ?? number;
    if (good.length >= COPIES) {
      try {
        for (const n of await numbers()) if (n < oldest) await files.remove(nameOf(n));
        good = good.slice(-COPIES);
      } catch {
        // Too many copies is no harm: the next save tries again.
      }
    }
    return { ok: true };
  }

  return { load: () => inTurn(load), save: (saved) => inTurn(() => save(saved)) };
}
