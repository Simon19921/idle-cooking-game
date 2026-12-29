// Crash and error reports. The real adapter is Crashlytics (WO-11); the fake records them.
import { describe, done, type Result } from './result.ts';

export interface Crashes {
  /** An error the game caught and lived through. Any value is accepted: whatever was thrown. */
  record(error: unknown, where: string): Result<undefined, 'failed'>;
  /** A short line kept with the next report, to know what led to it. Never personal data. */
  note(line: string): Result<undefined, 'failed'>;
}

export class FakeCrashes implements Crashes {
  readonly errors: { message: string; where: string }[] = [];
  readonly notes: string[] = [];

  record(error: unknown, where: string) {
    this.errors.push({ message: describe(error), where });
    return done;
  }

  note(line: string) {
    this.notes.push(line);
    return done;
  }
}
