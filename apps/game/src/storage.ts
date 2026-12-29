// Files in the browser's Web Storage (localStorage), for the browser build. The Android shell brings its own adapter (WO-10).
// Every call is done before it answers, and none waits for a timer: a save started when the page hides ends before the page goes.
import { describe, done, failed, ok, type Storage } from '@leftover-lane/services';

/** The part of the browser's `Storage` used here: tests pass one in memory. */
export type Shelf = {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

/** The games of this site share the browser's storage with anything else on the same address: every file name starts with this. */
export const PREFIX = 'leftover-lane/';

/** Browsers name a full storage differently: QuotaExceededError in most, NS_ERROR_DOM_QUOTA_REACHED in old Firefox. */
/** Not `instanceof Error`: a DOMException is one in some browsers only. */
const named = (e: unknown) => (typeof e === 'object' && e !== null ? (e as { name?: unknown; code?: unknown; message?: unknown }) : {});
const isFull = (e: unknown) => {
  const { name, code } = named(e);
  return (typeof name === 'string' && /quota/i.test(name)) || code === 22 || code === 1014;
};
const message = (e: unknown) => {
  const { name, message: text } = named(e);
  return typeof name === 'string' ? `${name}: ${String(text)}` : describe(e);
};

/**
 * `shelf` is `localStorage`. Web Storage keeps each item whole: `setItem` stores all of the text or throws and changes nothing.
 * The browser writes it to the disk on its own a moment later; nothing in a page can wait for that, so this is as sure as a page gets.
 */
export function webStorage(shelf: Shelf, prefix = PREFIX): Storage {
  const at = (name: string) => prefix + name;
  return {
    async list() {
      try {
        const names: string[] = [];
        for (let i = 0; i < shelf.length; i++) {
          const key = shelf.key(i);
          if (key?.startsWith(prefix)) names.push(key.slice(prefix.length));
        }
        return ok(names);
      } catch (e) {
        return failed('failed', message(e));
      }
    },
    async read(name) {
      try {
        const text = shelf.getItem(at(name));
        return text === null ? failed('missing', `no file named ${name}`) : ok(text);
      } catch (e) {
        return failed('failed', message(e));
      }
    },
    async write(name, text) {
      try {
        shelf.setItem(at(name), text);
        return done;
      } catch (e) {
        return failed(isFull(e) ? 'full' : 'failed', message(e));
      }
    },
    async rename(from, to) {
      try {
        const text = shelf.getItem(at(from));
        if (text === null) return failed('missing', `no file named ${from}`);
        if (from === to) return done;
        // The new name gets the whole text in one item, replacing what was there; only then does the old name go.
        shelf.setItem(at(to), text);
        shelf.removeItem(at(from));
        return done;
      } catch (e) {
        return failed('failed', message(e));
      }
    },
    async remove(name) {
      try {
        shelf.removeItem(at(name));
        return done;
      } catch (e) {
        return failed('failed', message(e));
      }
    },
  };
}
