// The player's consent for ads and statistics. The real adapter is Google's consent form (WO-11).
import { failed, ok, type Result } from './result.ts';

export type ConsentAnswer = 'yes' | 'no' | 'not asked';

export interface Consent {
  /** The answer kept from last time, without asking. */
  status(): ConsentAnswer;
  /** Shows the form if the law where the player is asks for it. Answers `not asked` where no form is needed. */
  ask(): Promise<Result<ConsentAnswer, 'offline' | 'failed'>>;
}

export class FakeConsent implements Consent {
  /** How many times the form was shown. */
  shown = 0;
  private answer: ConsentAnswer = 'not asked';
  private next: ConsentAnswer | 'offline' | 'failed' = 'yes';

  /** What the next ask() answers. `not asked`: no form is needed where this player is. */
  willAnswer(answer: ConsentAnswer | 'offline' | 'failed'): void {
    this.next = answer;
  }

  status() {
    return this.answer;
  }

  async ask() {
    const next = this.next;
    if (next === 'offline' || next === 'failed') return failed(next, `the fake consent form answers ${next}`);
    if (next !== 'not asked') this.shown += 1;
    this.answer = next;
    return ok(next);
  }
}
