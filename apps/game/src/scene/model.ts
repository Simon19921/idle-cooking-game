// The living kitchen, without drawing: what moves where, how fast, and who does what (WO-21, docs/GAME-DESIGN.md#a-living-kitchen).
// It only watches. It reads the state and the flow that the rules decided, and never changes either: an animation can't delay, block or change what is earned.
import type { Data } from '@leftover-lane/data';
import { flow as flowOf, levelOf, slowest, speedOf, type State } from '@leftover-lane/rules';

export type Scene = Data['scene'];
export type Flow = ReturnType<typeof flowOf>;
export type StepId = 'prep' | 'cook' | 'serve';
export const STEPS: readonly StepId[] = ['prep', 'cook', 'serve'];

/**
 * One stretch of a piece's way. `prep`: from the prep board to the cook. `cook`: from the cook to the server.
 * `serve`: from the server out to the diners. `fridge`: a leftover from the server to the fridge. `back`: from the fridge to the prep board of the dish that uses it.
 */
export type Leg = 'prep' | 'cook' | 'serve' | 'fridge' | 'back';

export type Piece = {
  id: number;
  /** The dish it is a portion of, or the dish it was left over from. */
  dish: string;
  kind: 'portion' | 'leftover';
  legs: readonly Leg[];
  leg: number;
  /** How far along the current leg, from 0 to 1. */
  t: number;
  /** Portions it carries: one, unless more were made while it waited its turn. */
  portions: number;
  /** How full the tray is drawn, from 1: past the top speed, a richer dish shows fuller trays (the table's `loads`). */
  fullness: number;
  /** For a leftover going back: the dish it becomes. */
  into?: string;
};

export type Cook = {
  step: StepId;
  /** `work`, `wait`, `idle`, or the id of a helping move, a reaction or a small moment. */
  pose: string;
  /** Scene time when the pose started. */
  since: number;
  /** 2 once the kitchen is strong enough for a second pair of hands. */
  hands: number;
  /** The step that holds the line back: its flag flutters and the others glance at it. */
  worried: boolean;
};

export type Options = {
  /** `less`: the "less movement" setting. The handing over stays; helping, reactions, small moments and fluttering stop. */
  motion: 'full' | 'less';
  /** Fewer pieces at once, for slow phones. */
  light: boolean;
};

/** Parts of a cook that move: two arms, the head, the hat. Counted against the limit of moving pieces. */
export const MOVING_PER_COOK = 4;

/** How much faster a step's movements play: once more for each milestone of the step, never past the limit. */
export function tempo(scene: Scene, stepLevel: number): number {
  const reached = scene.speed.stepMilestones.filter((m) => stepLevel >= m).length;
  return Math.min(scene.speed.max, scene.speed.perMilestone ** reached);
}

/** Past the top speed a strong dish shows fuller trays, then more hands: by the milestones the dish has reached. */
export function loadOf(scene: Scene, milestones: number): { portions: number; hands: number } {
  let row = scene.loads[0] ?? { portions: 1, hands: 1 };
  for (const l of scene.loads) if (milestones >= l.fromMilestone) row = l;
  return { portions: row.portions, hands: row.hands };
}

type Running = { id: string; cook: number; start: number; ms: number };
type Wave = { id: string; start: number; ms: number; msPerCook: number };

export class KitchenScene {
  /** Scene time in milliseconds: only what `update` was given. */
  now = 0;
  pieces: Piece[] = [];
  cooks: Cook[] = STEPS.map((step) => ({ step, pose: 'idle', since: 0, hands: 1, worried: false }));
  /** For each dish with movements: how far its ticket has turned from ink to colour, from 0 to 1. */
  colour: Record<string, number> = {};
  moment: Running | null = null;
  helping: Running | null = null;
  waves: Wave[] = [];
  /** Portions sent so far, by dish and way (`toast:made`, `roast:kept`, `toast:from:roast`): never more than the rules made. */
  sent: Record<string, number> = {};

  private readonly data: Data;
  private readonly random: () => number;
  private next = 1;
  private place: number | null = null;
  private owed: Record<string, number> = {};
  /** When the last piece left, on each way and for each dish. */
  private left: Partial<Record<'line' | 'fridge' | 'back', number>> = {};
  private lastSent: Record<string, number> = {};
  private levels: Record<string, number> | null = null;
  private momentClock = 0;
  private helpClock = 0;
  private helpTurn = 0;
  private opened: Record<string, number> = {};

  constructor(data: Data, random: () => number = Math.random) {
    this.data = data;
    this.random = random;
  }

  private get scene(): Scene {
    return this.data.scene;
  }

  /** The most pieces in flight at once, after the cooks and their moving parts. */
  pieceLimit(options: Options): number {
    const hands = this.cooks.reduce((n, c) => n + c.hands, 0);
    return (options.light ? this.scene.pieces.light : this.scene.pieces.max) - hands * MOVING_PER_COOK - 2;
  }

  /** Everything that moves now: pieces, the cooks' parts, a small moment, the flag. Always under the limit of the table. */
  moving(): number {
    return this.pieces.length + this.cooks.reduce((n, c) => n + c.hands, 0) * MOVING_PER_COOK + (this.moment ? 1 : 0) + 1;
  }

  /** How long a leg takes now, in milliseconds: faster with the step's milestones, never past the limit. */
  duration(state: Readonly<State>, leg: Leg): number {
    const h = this.scene.handOver;
    const step: StepId = leg === 'fridge' ? 'serve' : leg === 'back' ? 'prep' : leg;
    const base = leg === 'fridge' || leg === 'back' ? h.fridge : h[leg];
    return base / tempo(this.scene, levelOf(state.steps, step));
  }

  /** Moves the scene on by `ms`, as the kitchen is in `state`, sending what `flow` says. Reads both, changes neither. */
  update(state: Readonly<State>, flow: Flow, ms: number, options: Options): void {
    this.now += ms;
    if (state.place !== this.place) this.moveIn(state.place);
    const shown = this.scene.dishes.filter((d) => levelOf(state.stations, d.id) > 0);
    this.react(state, ms, options);
    this.move(state, ms);
    this.send(state, flow, shown.map((d) => d.id), ms, options);
    this.pose(state, shown.length > 0, ms, options);
  }

  /** A new place starts with an empty counter: nothing of the old kitchen follows. */
  private moveIn(place: number): void {
    this.place = place;
    this.pieces = [];
    this.waves = [];
    this.owed = {};
    this.left = {};
    this.lastSent = {};
    this.opened = {};
    this.levels = null;
  }

  /** Tickets turn to colour, and the cooks jump or high-five, when a dish opens or reaches a milestone. */
  private react(state: Readonly<State>, ms: number, options: Options): void {
    const before = this.levels;
    this.levels = { ...state.stations };
    for (const d of this.scene.dishes) {
      const level = levelOf(state.stations, d.id);
      if (level === 0) {
        this.colour[d.id] = 0;
        continue;
      }
      // At the first look, a dish already open is already in colour.
      if (before === null) this.colour[d.id] = 1;
      else if (levelOf(before, d.id) === 0) this.opened[d.id] = this.now - ms;
      const since = this.opened[d.id];
      this.colour[d.id] = since === undefined ? 1 : Math.min(1, (this.now - since) / this.scene.handOver.colourMs);
    }
    if (before === null || options.motion === 'less') return;
    const milestones = this.data.stations.milestones;
    for (const d of this.data.stations.stations) {
      const was = levelOf(before, d.id);
      const is = levelOf(state.stations, d.id);
      if (is === was) continue;
      const on = was === 0 ? 'new-dish' : milestones.some((m) => was < m && is >= m) ? 'milestone' : null;
      const r = on && this.scene.reacting.find((x) => x.on === on);
      if (r) this.waves.push({ id: r.id, start: this.now - ms, ms: r.ms, msPerCook: r.msPerCook });
    }
  }

  /** Pieces go along their legs, and leave the scene at the end of the last one. */
  private move(state: Readonly<State>, ms: number): void {
    const kept: Piece[] = [];
    for (const p of this.pieces) {
      let left = ms;
      while (left > 0 && p.leg < p.legs.length) {
        const leg = p.legs[p.leg] as Leg;
        const d = this.duration(state, leg);
        const room = (1 - p.t) * d;
        if (left < room) {
          p.t += left / d;
          left = 0;
        } else {
          left -= room;
          p.leg += 1;
          p.t = 0;
        }
      }
      if (p.leg < p.legs.length) kept.push(p);
    }
    this.pieces = kept;
  }

  /** New pieces for what the rules made: portions down the line, leftovers to the fridge, and back from it. */
  private send(state: Readonly<State>, flow: Flow, shown: string[], ms: number, options: Options): void {
    const limit = this.pieceLimit(options);
    const loads = new Map(shown.map((id) => {
      const level = levelOf(state.stations, id);
      return [id, loadOf(this.scene, this.data.stations.milestones.filter((m) => level >= m).length)];
    }));
    const hands = Math.max(1, ...[...loads.values()].map((l) => l.hands));
    for (const c of this.cooks) c.hands = hands;

    // What the rules made waits its turn, then goes as one piece that carries all of its dish's waiting portions. Pieces on the same
    // way leave one after the other, never on top of each other: that is what keeps a busy kitchen readable.
    type Load = Omit<Piece, 'id' | 'leg' | 't' | 'portions'>;
    const ways: Record<'line' | 'fridge' | 'back', { key: string; load: Load }[]> = { line: [], fridge: [], back: [] };
    const owe = (way: keyof typeof ways, key: string, rate: number, load: Load) => {
      this.owed[key] = (this.owed[key] ?? 0) + (rate * ms) / 1000;
      if (this.owed[key] >= 1) ways[way].push({ key, load });
    };
    for (const id of shown) {
      const f = flow[id];
      if (!f) continue;
      owe('line', `${id}:made`, f.made, { dish: id, kind: 'portion', legs: ['prep', 'cook', 'serve'], fullness: loads.get(id)?.portions ?? 1 });
      owe('fridge', `${id}:kept`, f.kept, { dish: id, kind: 'leftover', legs: ['fridge'], fullness: 1 });
      for (const [source, rate] of Object.entries(f.taken)) owe('back', `${id}:from:${source}`, rate, { dish: source, kind: 'leftover', legs: ['back'], into: id, fullness: 1 });
    }
    for (const way of ['line', 'fridge', 'back'] as const) {
      // Half the slowest stretch of the way: closer, a piece would catch up with the one before it there.
      const legs: Leg[] = way === 'line' ? ['prep', 'cook', 'serve'] : [way];
      const gap = Math.max(...legs.map((l) => this.duration(state, l))) / 2;
      if (this.now - (this.left[way] ?? -Infinity) < gap || this.pieces.length >= limit) continue;
      // The dish that left longest ago goes first, so each one is seen.
      const turn = ways[way].sort((x, y) => (this.lastSent[x.key] ?? -1) - (this.lastSent[y.key] ?? -1))[0];
      if (!turn) continue;
      const portions = Math.floor(this.owed[turn.key]!);
      this.pieces.push({ id: this.next++, leg: 0, t: 0, portions, ...turn.load });
      this.owed[turn.key]! -= portions;
      this.sent[turn.key] = (this.sent[turn.key] ?? 0) + portions;
      this.left[way] = this.now;
      this.lastSent[turn.key] = this.now;
    }
  }

  /** What each cook does: a reaction first, then a small moment, then helping the slowest step, then work. */
  private pose(state: Readonly<State>, working: boolean, ms: number, options: Options): void {
    const speeds = STEPS.map((s) => speedOf(state as State, this.data, s));
    const holdsBack = slowest(state as State, this.data);
    const uneven = Math.min(...speeds) < Math.max(...speeds);
    this.waves = this.waves.filter((w) => this.now < w.start + w.ms + w.msPerCook * (this.cooks.length - 1));
    if (this.moment && this.now >= this.moment.start + this.moment.ms) this.moment = null;
    if (this.helping && this.now >= this.helping.start + this.helping.ms) this.helping = null;

    if (options.motion === 'less') {
      this.waves = [];
      this.moment = null;
      this.helping = null;
    } else {
      this.startMoment(working, ms);
      this.startHelping(holdsBack, working && uneven, ms);
    }

    this.cooks.forEach((c, i) => {
      const wave = this.waves.find((w) => this.now >= w.start + w.msPerCook * i);
      const pose = wave
        ? wave.id
        : this.moment?.cook === i
          ? this.moment.id
          : this.helping?.cook === i
            ? this.helping.id
            : !working
              ? 'idle'
              : uneven && c.step !== holdsBack
                ? 'wait'
                : 'work';
      if (pose !== c.pose) {
        c.pose = pose;
        c.since = wave ? wave.start + wave.msPerCook * i : this.now;
      }
      c.worried = working && uneven && c.step === holdsBack;
    });
  }

  /** One small moment at a time, rare enough to stay a surprise, at normal speed whatever the level. */
  private startMoment(working: boolean, ms: number): void {
    const m = this.scene.moments;
    this.momentClock += ms;
    if (this.momentClock < m.everySeconds * 1000) return;
    this.momentClock = 0;
    if (this.moment || this.random() >= m.chance) return;
    const can = m.list.filter((x) => x.idleOnly === !working);
    const pick = can[Math.floor(this.random() * can.length)];
    if (!pick) return;
    const free = this.cooks.map((_, i) => i).filter((i) => this.helping?.cook !== i);
    const cook = free[Math.floor(this.random() * free.length)];
    if (cook !== undefined) this.moment = { id: pick.id, cook, start: this.now, ms: pick.ms };
  }

  /** When a step holds the line back, the cook next to it helps: leans over, passes the pepper, holds the next plate ready. */
  private startHelping(holdsBack: string, needed: boolean, ms: number): void {
    this.helpClock += ms;
    if (!needed || this.helping || this.helpClock < 4000) return;
    this.helpClock = 0;
    const at = STEPS.indexOf(holdsBack as StepId);
    const cook = at === STEPS.length - 1 ? at - 1 : at + 1;
    const move = this.scene.helping[this.helpTurn++ % this.scene.helping.length];
    if (move && cook !== this.moment?.cook) this.helping = { id: move.id, cook, start: this.now, ms: move.ms };
  }
}
