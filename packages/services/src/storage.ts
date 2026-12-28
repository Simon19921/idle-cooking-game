// Files on the phone. The real adapter (WO-10) writes with Capacitor Filesystem; the fake keeps them in memory and can fail on command.
import { done, failed, ok, type Result } from './result.ts';

export interface Storage {
  /** The names of the files, in no set order. */
  list(): Promise<Result<string[], 'failed'>>;
  read(name: string): Promise<Result<string, 'missing' | 'failed'>>;
  /**
   * Answers ok only once the text is on the disk itself, not in a memory that a power cut empties.
   * A failed write can leave the start of the text: write a draft, read it back, then rename (packages/save does).
   */
  write(name: string, text: string): Promise<Result<undefined, 'full' | 'failed'>>;
  /** Gives a file its final name in one go, replacing one of that name: afterwards it is there whole, or not there. */
  rename(from: string, to: string): Promise<Result<undefined, 'missing' | 'failed'>>;
  /** Removing a file that isn't there is fine. */
  remove(name: string): Promise<Result<undefined, 'failed'>>;
}

type Operation = 'list' | 'read' | 'write' | 'rename' | 'remove';

/** Files in memory, and the failures a phone can have, one at a time, on command. */
export class FakeStorage implements Storage {
  /** What is "on the disk": tests read and change it directly, for example to spoil a file. */
  readonly files = new Map<string, string>();
  /** Every call, in order, as `operation name`: to see what the game did. */
  readonly calls: string[] = [];
  /** Characters the disk can hold in all; a write past it keeps what fits and answers `full`. */
  room = Number.POSITIVE_INFINITY;
  private failures: { operation: Operation; why: 'failed' | 'missing' }[] = [];
  private crash = false;
  private renameReportsFailure = false;

  /** The next write keeps only the first half of its text and answers failed, as if the phone died while writing. */
  crashNextWrite(): void {
    this.crash = true;
  }

  /** The next call of this operation fails and changes nothing. */
  failNext(operation: Operation): void {
    this.failures.push({ operation, why: 'failed' });
  }

  /** The next rename takes effect but answers failed: a phone can do both. */
  renameThenFail(): void {
    this.renameReportsFailure = true;
  }

  private failure(operation: Operation) {
    const i = this.failures.findIndex((f) => f.operation === operation);
    if (i < 0) return undefined;
    this.failures.splice(i, 1);
    return failed('failed', `the fake storage was told to fail this ${operation}`);
  }

  private used(except?: string) {
    let n = 0;
    for (const [name, text] of this.files) if (name !== except) n += text.length;
    return n;
  }

  async list() {
    this.calls.push('list');
    return this.failure('list') ?? ok([...this.files.keys()]);
  }

  async read(name: string) {
    this.calls.push(`read ${name}`);
    const f = this.failure('read');
    if (f) return f;
    const text = this.files.get(name);
    return text === undefined ? failed('missing', `no file named ${name}`) : ok(text);
  }

  async write(name: string, text: string) {
    this.calls.push(`write ${name}`);
    const f = this.failure('write');
    if (f) return f;
    if (this.crash) {
      this.crash = false;
      this.files.set(name, text.slice(0, Math.floor(text.length / 2)));
      return failed('failed', 'the phone stopped in the middle of the write');
    }
    const free = Math.max(0, this.room - this.used(name));
    if (text.length > free) {
      this.files.set(name, text.slice(0, free));
      return failed('full', 'the disk is full');
    }
    this.files.set(name, text);
    return done;
  }

  async rename(from: string, to: string) {
    this.calls.push(`rename ${from} ${to}`);
    const f = this.failure('rename');
    if (f) return f;
    const text = this.files.get(from);
    if (text === undefined) return failed('missing', `no file named ${from}`);
    this.files.delete(from);
    this.files.set(to, text);
    if (this.renameReportsFailure) {
      this.renameReportsFailure = false;
      return failed('failed', 'the rename was done but reported an error');
    }
    return done;
  }

  async remove(name: string) {
    this.calls.push(`remove ${name}`);
    const f = this.failure('remove');
    if (f) return f;
    this.files.delete(name);
    return done;
  }
}

/** The same files with calls that throw on failure, for code written that way (the `Files` of packages/save). */
export function throwingFiles(storage: Storage) {
  const value = <T>(r: Result<T, string>): T => {
    if (r.ok) return r.value;
    throw new Error(`${r.why}: ${r.message}`);
  };
  return {
    list: async () => value(await storage.list()),
    read: async (name: string) => value(await storage.read(name)),
    write: async (name: string, text: string) => void value(await storage.write(name, text)),
    rename: async (from: string, to: string) => void value(await storage.rename(from, to)),
    remove: async (name: string) => void value(await storage.remove(name)),
  };
}
