// One game at a time in this browser: two tabs that both played and saved would keep loading each other's game over their own.
// The Web Locks API holds the game for the tab that opened it first, until that tab goes. An old browser without it plays on,
// and the store still finds the other copy before each write (packages/save).

type Lock = unknown;
/** The part of `navigator.locks` used here: tests pass a fake. */
export type Locks = {
  request(name: string, options: { ifAvailable?: boolean }, work: (lock: Lock | null) => Promise<void> | void): Promise<unknown>;
};

export const LOCK = 'leftover-lane/game';

/** Holds the game for this page. Resolves once it is held; `waiting` is called first when another tab holds it. */
export function holdTheGame(locks: Locks | undefined, waiting: () => void): Promise<void> {
  if (!locks) return Promise.resolve();
  /** Kept while the page lives: the lock goes with it. */
  const forever = () => new Promise<void>(() => undefined);
  return new Promise((held) => {
    const wait = () => {
      waiting();
      locks.request(LOCK, {}, () => {
        held();
        return forever();
      }).catch(() => held());
    };
    locks.request(LOCK, { ifAvailable: true }, (lock) => {
      if (lock === null) return wait();
      held();
      return forever();
    }).catch(() => held()); // a browser that refuses locks here: as without them
  });
}
