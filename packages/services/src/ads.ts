// Rewarded ads, only ever chosen by the player (CLAUDE.md). The real adapter is AdMob (WO-11); the fake grants or fails on command.
import { failed, ok, type Result } from './result.ts';

/**
 * `rewarded`: the player watched to the end. Grant the reward once per `rewardId`: the save keeps the ids (`rewards`), so the same
 * reward heard twice is granted once. `closed`: shut before the reward, so nothing is granted.
 */
export type AdOutcome = { kind: 'rewarded'; rewardId: string } | { kind: 'closed' };

export interface Ads {
  /** Whether an ad can be shown now: the button is shown only then. */
  ready(placement: string): Promise<boolean>;
  show(placement: string): Promise<Result<AdOutcome, 'not ready' | 'failed'>>;
}

type Next = AdOutcome | { kind: 'fail'; why: 'not ready' | 'failed' };

export class FakeAds implements Ads {
  /** Every placement shown, in order. */
  readonly shown: string[] = [];
  /** Every placement whose button asked whether an ad was ready. */
  readonly checked: string[] = [];
  /** When false, no ad is ready and show() answers `not ready`. */
  available = true;
  private next: Next[] = [];
  private count = 0;

  /** What the next shows answer, in order; once used up, every ad is watched to the end. */
  willReward(rewardId?: string): void {
    this.next.push({ kind: 'rewarded', rewardId: rewardId ?? this.newId() });
  }
  willClose(): void {
    this.next.push({ kind: 'closed' });
  }
  willFail(why: 'not ready' | 'failed' = 'failed'): void {
    this.next.push({ kind: 'fail', why });
  }

  private newId() {
    this.count += 1;
    return `fake-reward-${this.count}`;
  }

  async ready(placement: string) {
    this.checked.push(placement);
    return this.available;
  }

  async show(placement: string) {
    if (!this.available) return failed('not ready', 'no ad is loaded');
    this.shown.push(placement);
    const next = this.next.shift() ?? { kind: 'rewarded', rewardId: this.newId() };
    if (next.kind === 'fail') return failed(next.why, 'the fake ads were told to fail');
    return ok(next);
  }
}
