// Statistics. The real adapter is Firebase Analytics (WO-11); the fake keeps the events in a list for tests to read.
import { done, failed, type Result } from './result.ts';

export type Params = Record<string, string | number | boolean>;
export type StatEvent = { name: string; params: Params };

/** Our own naming rule for events and their keys: lower case words joined by `_`, such as `clock_moved`. */
export const EVENT_NAME = /^[a-z][a-z0-9_]{0,39}$/;

export interface Stats {
  /** Sent later in the background: an answer of ok means "taken", not "arrived". Never personal data. */
  log(name: string, params?: Params): Result<undefined, 'bad name' | 'failed'>;
}

export function checkEvent(name: string, params: Params): Result<undefined, 'bad name'> {
  const bad = [name, ...Object.keys(params)].find((n) => !EVENT_NAME.test(n));
  return bad === undefined ? done : failed('bad name', `"${bad}" is not lower case words joined by _`);
}

export class FakeStats implements Stats {
  readonly events: StatEvent[] = [];
  /** When true, every log fails, as a full queue would. */
  broken = false;

  log(name: string, params: Params = {}) {
    const checked = checkEvent(name, params);
    if (!checked.ok) return checked;
    if (this.broken) return failed('failed', 'the fake statistics were told to fail');
    this.events.push({ name, params: { ...params } });
    return done;
  }

  /** The events of one name, for a test. */
  named(name: string): StatEvent[] {
    return this.events.filter((e) => e.name === name);
  }
}
