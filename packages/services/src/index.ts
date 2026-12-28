// The interfaces to every outside service, each with a fake (WO-09, docs/ARCHITECTURE.md section 3).
// The game and the tests use only these. Real adapters come with the Android shell and the accounts (WO-10 to WO-12, WO-16, WO-20).
// Contract tests that any real adapter must pass: '@leftover-lane/services/contracts'.
import { FakeAds, type Ads } from './ads.ts';
import { FakeBoard, type Board } from './board.ts';
import { FakeClock, type Clock } from './clock.ts';
import { FakeConsent, type Consent } from './consent.ts';
import { FakeCrashes, type Crashes } from './crashes.ts';
import { FakeFeedback, type Feedback } from './feedback.ts';
import { FakePurchases, type Purchases } from './purchases.ts';
import { FakeRemoteSettings, type RemoteSettings } from './remote-settings.ts';
import { FakeStats, type Stats } from './stats.ts';
import { FakeStorage, type Storage } from './storage.ts';

export * from './ads.ts';
export * from './board.ts';
export * from './clock.ts';
export * from './consent.ts';
export * from './crashes.ts';
export * from './feedback.ts';
export * from './purchases.ts';
export * from './remote-settings.ts';
export * from './result.ts';
export * from './stats.ts';
export * from './storage.ts';

/** Everything the game reaches outside itself. */
export type Services = {
  storage: Storage;
  clock: Clock;
  ads: Ads;
  purchases: Purchases;
  stats: Stats;
  crashes: Crashes;
  remoteSettings: RemoteSettings;
  feedback: Feedback;
  board: Board;
  consent: Consent;
};

export type Fakes = {
  storage: FakeStorage;
  clock: FakeClock;
  ads: FakeAds;
  purchases: FakePurchases;
  stats: FakeStats;
  crashes: FakeCrashes;
  remoteSettings: FakeRemoteSettings;
  feedback: FakeFeedback;
  board: FakeBoard;
  consent: FakeConsent;
};

/**
 * Every service as a fake, sharing one clock: the edge fakes answer its true time, which the player can't change.
 * With no account anywhere, the whole game runs on these, in the tests and in the browser.
 */
export function createFakes(): Fakes;
/** With a real clock, as in the browser: the edge fakes answer its wall clock. */
export function createFakes<C extends Clock>(clock: C): Omit<Fakes, 'clock'> & { clock: C };
export function createFakes(clock: Clock = new FakeClock()) {
  const serverTime = () => (clock instanceof FakeClock ? clock.trueTime : clock.read().wall);
  return {
    storage: new FakeStorage(),
    clock,
    ads: new FakeAds(),
    purchases: new FakePurchases(),
    stats: new FakeStats(),
    crashes: new FakeCrashes(),
    remoteSettings: new FakeRemoteSettings(serverTime),
    feedback: new FakeFeedback(serverTime),
    board: new FakeBoard(serverTime),
    consent: new FakeConsent(),
  };
}
