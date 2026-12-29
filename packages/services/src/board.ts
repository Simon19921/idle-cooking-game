// The testers' board, from version 0.1 to 0.9 (docs/DECISIONS.md, 2026-12-28; built in WO-29). The real adapter calls an edge function with a D1 table.
import { failed, ok, type Result } from './result.ts';

/** One line of the board. `stars` is the large number as text (packages/num). `at`: when the row was reached, by the server's clock. */
export type Row = { name: string; kitchen: number; stars: string; dish: string; at: number };
export type Entry = Omit<Row, 'at'>;

export interface Board {
  /** The best rows, in the server's order. */
  top(count: number): Promise<Result<{ rows: Row[]; serverTime: number }, 'offline' | 'failed'>>;
  /** `refused name`: the name is not allowed; ask the player for another. */
  submit(entry: Entry): Promise<Result<{ serverTime: number }, 'refused name' | 'offline' | 'failed'>>;
}

export class FakeBoard implements Board {
  /** The rows the board returns, in this order; submit() adds or replaces the row of that name. */
  rows: Row[] = [];
  online = true;
  /** Names the fake refuses, compared without case. */
  refused: string[] = [];
  /** When true, every call answers `failed`, as a server error would. */
  broken = false;
  private readonly serverTime: () => number;

  constructor(serverTime: () => number) {
    this.serverTime = serverTime;
  }

  private down() {
    if (!this.online) return failed('offline', 'no connection');
    if (this.broken) return failed('failed', 'the fake board was told to fail');
    return undefined;
  }

  async top(count: number) {
    return this.down() ?? ok({ rows: this.rows.slice(0, Math.max(0, count)).map((r) => ({ ...r })), serverTime: this.serverTime() });
  }

  async submit(entry: Entry) {
    const down = this.down();
    if (down) return down;
    if (this.refused.some((n) => n.toLowerCase() === entry.name.toLowerCase())) return failed('refused name', 'this name is not allowed');
    const at = this.serverTime();
    this.rows = [...this.rows.filter((r) => r.name !== entry.name), { ...entry, at }];
    return ok({ serverTime: at });
  }
}
