// What players write to us. The real adapter sends to an edge function (WO-16); reports wait on the phone until it can.
import { failed, ok, type Result } from './result.ts';

/** Never personal data: the edge function turns it into a public issue. `save` is an export code, only if the player chose to attach it. */
export type Report = { text: string; version: string; save?: string };

export interface Feedback {
  /** Puts the report in the queue on the phone; it is sent by flush(). Answers how many wait. */
  send(report: Report): Promise<Result<number, 'too long' | 'failed'>>;
  /** Sends what waits, oldest first. Answers how many were sent and how many still wait. Nothing is lost while offline. */
  flush(): Promise<Result<{ sent: number; waiting: number; serverTime: number }, 'offline' | 'failed'>>;
  waiting(): Promise<number>;
}

export const REPORT_MAX = 2000;

export class FakeFeedback implements Feedback {
  /** What arrived at the edge function. */
  readonly delivered: Report[] = [];
  /** False for as long as the test wants: hours, days. */
  online = true;
  private queue: Report[] = [];
  private readonly serverTime: () => number;

  constructor(serverTime: () => number) {
    this.serverTime = serverTime;
  }

  async send(report: Report) {
    if (report.text.length > REPORT_MAX) return failed('too long', `a report holds at most ${REPORT_MAX} characters`);
    this.queue.push({ ...report });
    return ok(this.queue.length);
  }

  async flush() {
    if (!this.online) return failed('offline', 'no connection');
    const sent = this.queue.length;
    this.delivered.push(...this.queue);
    this.queue = [];
    return ok({ sent, waiting: 0, serverTime: this.serverTime() });
  }

  async waiting() {
    return this.queue.length;
  }
}
