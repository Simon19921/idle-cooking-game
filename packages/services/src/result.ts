// What every service call answers: a value, or a reason it failed. A service never throws into the game (architecture, section 3).

export type Ok<T> = { ok: true; value: T };
/** `why` is one of a few words the game can act on; `message` is for logs and crash reports, never shown as is. */
export type Failed<W extends string> = { ok: false; why: W; message: string };
export type Result<T, W extends string> = Ok<T> | Failed<W>;

export const ok = <T>(value: T): Ok<T> => ({ ok: true, value });
export const done: Ok<undefined> = Object.freeze({ ok: true, value: undefined }) as Ok<undefined>;
export const failed = <W extends string>(why: W, message: string): Failed<W> => ({ ok: false, why, message });

/** A message from anything thrown, without throwing again (an object can refuse to become text). */
export function describe(thrown: unknown): string {
  try {
    if (thrown instanceof Error) return `${thrown.name}: ${thrown.message}`;
    return String(thrown);
  } catch {
    return 'something that cannot be shown was thrown';
  }
}

/**
 * For real adapters: runs work that may throw or reject, and answers `failed(why)` instead.
 * The adapters of WO-10 to WO-12 wrap every call to a plugin or the network in it.
 */
export async function guard<T, W extends string>(why: W, work: () => Promise<Result<T, W>> | Result<T, W>): Promise<Result<T, W | typeof why>> {
  try {
    return await work();
  } catch (e) {
    return failed(why, describe(e));
  }
}
