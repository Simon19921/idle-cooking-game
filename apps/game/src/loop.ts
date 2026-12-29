// The game loop: time goes to the rules in whole ticks, then whoever watches sees the result.
// Watchers, such as the kitchen scene, only read: the rules give the same game with or without them.
import type { Data } from '@leftover-lane/data';
import { type Action, apply, flow, type Refusal, type State, step, TICKS } from '@leftover-lane/rules';

export type Flow = ReturnType<typeof flow>;
export type Watcher = (state: Readonly<State>, flow: Flow, ms: number) => void;

export class Loop {
  state: State;
  flow: Flow;
  private readonly data: Data;
  private readonly watchers: Watcher[];
  /** Milliseconds not yet worth a whole tick. */
  private carry = 0;

  constructor(state: State, data: Data, watchers: Watcher[] = []) {
    this.state = state;
    this.data = data;
    this.watchers = watchers;
    this.flow = flow(state, data);
  }

  /** Moves the game on by `ms` of play. Time away goes through `away` (WO-13), not through here. */
  advance(ms: number): void {
    this.carry += Math.max(0, ms);
    const ticks = Math.floor((this.carry * TICKS) / 1000);
    if (ticks > 0) {
      this.carry -= (ticks * 1000) / TICKS;
      this.state = step(this.state, ticks, this.data);
      this.flow = flow(this.state, this.data);
    }
    for (const w of this.watchers) w(this.state, this.flow, ms);
  }

  /** The game goes on from another state the rules gave: time away paid on return, or a game loaded again (session.ts). */
  replace(state: State): void {
    this.state = state;
    this.flow = flow(state, this.data);
    this.carry = 0;
  }

  /** Does what the player asked, or answers why not. */
  act(action: Action): Refusal | undefined {
    const { state, refused } = apply(this.state, action, this.data);
    if (!refused) {
      this.state = state;
      this.flow = flow(state, this.data);
    }
    return refused;
  }
}
