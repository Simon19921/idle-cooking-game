// One game at a time: a second tab waits, and plays once the first one goes.
import { expect, test } from 'vitest';
import { holdTheGame, type Locks } from './lock.ts';

/** Locks shared by the tabs of one browser: a holder keeps its lock until its work ends. */
function browserLocks() {
  let held = false;
  const queue: (() => void)[] = [];
  let release: (() => void) | undefined;
  const run = (work: (lock: unknown) => Promise<void> | void) => {
    held = true;
    const done = Promise.resolve(work({}));
    const ended = new Promise<void>((end) => (release = end));
    void Promise.race([done, ended]).then(() => {
      held = false;
      queue.shift()?.();
    });
    return done;
  };
  const locks: Locks = {
    request(_name, options, work) {
      if (!held) return run(work);
      if (options.ifAvailable) return Promise.resolve(work(null));
      return new Promise((done) => queue.push(() => void run(work).then(done)));
    },
  };
  return { locks, closeHolder: () => release?.() };
}
const tick = () => new Promise((done) => setTimeout(done, 0));

test('the first tab plays at once, a second waits and plays once the first closes', async () => {
  const b = browserLocks();
  let firstWaited = false;
  await holdTheGame(b.locks, () => (firstWaited = true));
  expect(firstWaited).toBe(false);

  let secondWaited = false;
  let secondPlays = false;
  void holdTheGame(b.locks, () => (secondWaited = true)).then(() => (secondPlays = true));
  await tick();
  expect(secondWaited).toBe(true);
  expect(secondPlays).toBe(false);

  b.closeHolder();
  await tick();
  await tick();
  expect(secondPlays).toBe(true);
});

test('a browser without locks plays at once', async () => {
  let waited = false;
  await holdTheGame(undefined, () => (waited = true));
  expect(waited).toBe(false);
});

test('a browser that refuses locks plays on as if it had none', async () => {
  const refusing: Locks = { request: () => Promise.reject(new Error('SecurityError')) };
  await expect(holdTheGame(refusing, () => undefined)).resolves.toBeUndefined();
});
