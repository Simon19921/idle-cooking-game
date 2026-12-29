// Remote settings: a signed file on Cloudflare that can change a listed part of the numbers without a new build (WO-12).
// The service only fetches the file and checks its signature. Whether its contents make sense is checked by `data`, which falls back on the bundled file.
import { failed, ok, type Result } from './result.ts';

/** `serverTime`: the server's time with the answer, for the game's clock (docs/ARCHITECTURE.md#game-time). */
export type Fetched = { text: string; serverTime: number };

export interface RemoteSettings {
  /** `none`: no file is published. `bad signature`: a file came but was not ours, so it is ignored. */
  fetch(): Promise<Result<Fetched, 'none' | 'offline' | 'bad signature' | 'failed'>>;
}

type Answer = { kind: 'file'; text: string } | { kind: 'fail'; why: 'none' | 'offline' | 'bad signature' | 'failed' };

export class FakeRemoteSettings implements RemoteSettings {
  /** How many times the file was asked for. */
  asked = 0;
  private answer: Answer = { kind: 'fail', why: 'none' };
  private readonly serverTime: () => number;

  constructor(serverTime: () => number) {
    this.serverTime = serverTime;
  }

  /** From now on, answers this file. */
  give(text: string): void {
    this.answer = { kind: 'file', text };
  }
  /** A file signed as ours but whose contents are spoiled: `data` must refuse it and keep the bundled one. */
  giveBroken(text = '{"version": 3, "prices": [1, 2,'): void {
    this.answer = { kind: 'file', text };
  }
  /** No file, no connection, a foreign file, or an error, from now on. */
  giveNothing(why: 'none' | 'offline' | 'bad signature' | 'failed' = 'offline'): void {
    this.answer = { kind: 'fail', why };
  }

  async fetch() {
    this.asked += 1;
    const a = this.answer;
    return a.kind === 'file' ? ok({ text: a.text, serverTime: this.serverTime() }) : failed(a.why, `the fake settings answer ${a.why}`);
  }
}
