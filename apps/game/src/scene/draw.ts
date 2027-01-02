// Draws the living kitchen in cut paper with PixiJS (look 2 deeper, docs/LOOKS.md). Only reads the scene.
// Every piece is cut once into a shared shape and reused, so a frame only moves and turns things.
import type { Data, Language } from '@leftover-lane/data';
import { levelOf, placeAt, slowest, type State } from '@leftover-lane/rules';
import { Container, Graphics, GraphicsContext, type StrokeStyle, Text, type TextStyleOptions } from 'pixi.js';
import { along, COUNTER, FRIDGE, HEIGHT, STATION_X, TICKET, WIDTH } from './layout.ts';
import { type Cook, type KitchenScene, type Options, STEPS, type StepId, tempo } from './model.ts';

type Shape = Data['scene']['dishes'][number]['prep'];

const INK = 0x2b1c18;
const PAPER = 0xf6ecd6;
const SHADOW = { color: 0x2b1c18, alpha: 0.22 };
const RED = 0xb0392b;
const TEAL = 0x1f5a5c;
const SKIN = [0xe8b48f, 0x8a5a3c, 0xf0c7a3];
const APRON = [TEAL, RED, 0xd59b2d];

const darker = (colour: number, by = 0.72) =>
  (Math.round(((colour >> 16) & 255) * by) << 16) | (Math.round(((colour >> 8) & 255) * by) << 8) | Math.round((colour & 255) * by);
const hex = (s: string) => Number.parseInt(s.slice(1), 16);

/** Ink or white, whichever reads better on this colour (the contrast of WCAG 2). */
export function readable(on: number): number {
  const light = (c: number) => [16, 8, 0].map((s) => ((c >> s) & 255) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * ([0.2126, 0.7152, 0.0722][i] ?? 0), 0);
  const white = 1.05 / (light(on) + 0.05);
  const ink = (light(on) + 0.05) / (light(INK) + 0.05);
  return ink > white ? INK : 0xffffff;
}

/**
 * Half a disc, as points: the lower half with `way` 1, the upper with -1. Not PixiJS's `arc`, which repeats the point it starts from:
 * the outline then has a corner that is no number, and a phone draws it as a line across the kitchen.
 */
function half(x: number, y: number, radius: number, way: 1 | -1): number[] {
  const parts = 16;
  return Array.from({ length: parts + 1 }, (_, i) => (i / parts) * Math.PI).flatMap((a) => [x + radius * Math.cos(a), y + way * radius * Math.sin(a)]);
}

/** Cuts one shape out of paper: a shadow on the layer behind, the piece, and its darker edge. */
export function cut(shape: Shape, colour: number): GraphicsContext {
  const g = new GraphicsContext();
  const edge = { width: 1.5, color: darker(colour, 0.55) };
  const both = (draw: (dx: number, dy: number) => void) => {
    draw(1.5, 2.5);
    g.fill(SHADOW);
    draw(0, 0);
    g.fill(colour).stroke(edge);
  };
  switch (shape) {
    case 'loaf':
      both((x, y) => g.roundRect(-11 + x, -7 + y, 22, 12, 6));
      g.moveTo(-5, -5).lineTo(-3, 1).moveTo(1, -5).lineTo(3, 1).stroke({ width: 1.2, color: darker(colour, 0.6) });
      break;
    case 'slice':
      both((x, y) => g.poly([-8 + x, 4 + y, -8 + x, -4 + y, -4 + x, -8 + y, 4 + x, -8 + y, 8 + x, -4 + y, 8 + x, 4 + y]));
      break;
    case 'board':
      both((x, y) => g.roundRect(-13 + x, -3 + y, 26, 6, 2));
      g.circle(-4, -6, 3).fill(colour).circle(3, -6, 3).fill(darker(colour, 0.85));
      break;
    case 'pot':
      both((x, y) => g.roundRect(-11 + x, -10 + y, 22, 14, 3));
      g.roundRect(-13, -12, 26, 3, 1).fill(darker(colour, 0.6));
      break;
    case 'bowl':
      both((x, y) => g.poly(half(x, -4 + y, 10, 1)));
      g.ellipse(0, -4, 9, 2).fill(darker(colour, 0.8));
      break;
    case 'tray':
      both((x, y) => g.roundRect(-13 + x, -3 + y, 26, 5, 1.5));
      g.ellipse(0, -6, 8, 5).fill(colour).stroke(edge);
      break;
    case 'dome':
      both((x, y) => g.poly(half(x, 2 + y, 11, -1)));
      g.roundRect(-13, 1, 26, 3, 1).fill(0xd8d2c4).circle(0, -10, 2).fill(0xbdb5a4);
      break;
    case 'missing':
      // The placeholder: a plain square with a cross, for a dish whose art is still to draw.
      both((x, y) => g.rect(-9 + x, -12 + y, 18, 16));
      g.moveTo(-6, -9).lineTo(6, 1).moveTo(6, -9).lineTo(-6, 1).stroke({ width: 1.5, color: RED });
      break;
    case 'plate':
      both((x, y) => g.ellipse(x, y, 12, 4));
      g.roundRect(-6, -5, 12, 4, 1.5).fill(colour);
      break;
  }
  return g;
}

/** The plain paper of an order ticket, before the colour. */
const PLAIN = 0xf6f2e4;
/**
 * The same piece as printed in ink on plain paper (docs/LOOKS.md, "From a plain ticket to colour"): no colour, no shadow, every
 * shape with its outline. Made from the coloured piece, so that any new art has its ink version by itself.
 */
export function inked(from: GraphicsContext): GraphicsContext {
  const to = new GraphicsContext();
  from.instructions.forEach((i, k) => {
    if (i.action !== 'fill' && i.action !== 'stroke') return;
    const { color, alpha } = i.data.style;
    const width = (i.data.style as StrokeStyle).width ?? 1;
    if (i.action === 'fill') {
      if (alpha < 0.5) return; // a shadow: ink has no depth
      to.beginPath().path(i.data.path.clone()).fill(color === INK ? INK : PLAIN);
      const next = from.instructions[k + 1];
      if (color !== INK && !(next?.action === 'stroke' && next.data.path === i.data.path)) to.stroke({ width: 0.8, color: INK, alpha: 0.7 });
    } else {
      to.beginPath().path(i.data.path.clone()).stroke({ width: Math.min(1, width), color: INK, alpha: alpha < 1 ? 0.18 : 0.8 });
    }
  });
  return to;
}
/** Turns everything drawn in there to ink, for good. */
function printInInk(c: Container): void {
  if (c instanceof Graphics) {
    const colour = c.context;
    c.context = inked(colour);
    colour.destroy();
  } else if (c instanceof Text) c.style.fill = INK;
  for (const k of c.children) printInInk(k as Container);
}

/** A jointed paper cook: body, head and hat, and two arms turning at the shoulders. */
class CookView extends Container {
  readonly body = new Container();
  readonly head = new Graphics();
  readonly hat = new Graphics();
  readonly left = new Graphics();
  readonly right = new Graphics();
  readonly prop = new Graphics();
  readonly flag = new Container();
  /** Shown behind the cook once the kitchen is strong enough for a second pair of hands. */
  readonly helper = new Graphics();

  constructor(index: number, slowestWord: string) {
    super();
    const skin = SKIN[index % SKIN.length] ?? SKIN[0]!;
    const apron = APRON[index % APRON.length] ?? TEAL;
    this.helper.roundRect(-30, -44, 22, 44, 9).fill(darker(PAPER, 0.9)).stroke({ width: 1.5, color: darker(PAPER, 0.6) });
    this.helper.circle(-19, -52, 8).fill(darker(skin, 0.95)).circle(-21.5, -53, 1.1).fill(INK).circle(-16, -53, 1.1).fill(INK);
    this.addChild(this.helper);
    // The jacket, with its shadow, and the apron.
    const jacket = new Graphics()
      .roundRect(-14 + 2, -46 + 3, 28, 48, 10).fill(SHADOW)
      .roundRect(-14, -46, 28, 48, 10).fill(0xfbf7ee).stroke({ width: 1.5, color: 0xb9ad96 })
      .roundRect(-9, -26, 18, 26, 3).fill(apron);
    this.body.addChild(jacket);
    for (const [arm, x] of [[this.left, -13], [this.right, 13]] as const) {
      arm.roundRect(-3.5, 0, 7, 24, 3.5).fill(0xfbf7ee).stroke({ width: 1.2, color: 0xb9ad96 }).circle(0, 25, 3.5).fill(skin);
      arm.position.set(x, -40);
      this.body.addChild(arm);
    }
    this.head.circle(0, 0, 10).fill(skin).stroke({ width: 1.2, color: darker(skin, 0.6) });
    this.head.circle(-3.5, -1, 1.3).fill(INK).circle(3.5, -1, 1.3).fill(INK);
    this.head.position.set(0, -58);
    this.hat.roundRect(-9, -10, 18, 10, 2).fill(0xffffff).stroke({ width: 1.2, color: 0xc9c2b2 });
    this.hat.circle(-6, -13, 6).circle(0, -16, 7).circle(6, -13, 6).fill(0xffffff).stroke({ width: 1.2, color: 0xc9c2b2 });
    this.hat.position.set(0, -66);
    this.body.addChild(this.head, this.hat, this.prop);
    this.addChild(this.body);

    // The flag over the step that holds the line back.
    const pole = new Graphics().rect(0, -32, 2, 34).fill(INK);
    const word = new Text({ text: slowestWord, style: label(8, 0xffffff) });
    word.position.set(6, -30);
    // The cloth grows with its word: "Le plus lent" is longer than "Slowest". Its notch stays 8 px in from the end. The width is
    // reckoned from the letters (bold Georgia at 8 px is under 5.2 px a letter), so drawing never waits on measuring text.
    const end = Math.max(58, Math.ceil(slowestWord.length * 5.2) + 18);
    const cloth = new Graphics().poly([2, -32, end, -32, end - 8, -24, end, -16, 2, -16]).fill(RED).stroke({ width: 1, color: darker(RED) });
    this.flag.addChild(pole, cloth, word);
    this.flag.position.set(16, -96);
    this.addChild(this.flag);
  }

  /** Sets the joints for the cook's pose at scene time `now`. `speed` is the step's tempo; poses of small moments ignore it. */
  pose(cook: Cook, now: number, speed: number, still: boolean, toward: number): void {
    const t = (now - cook.since) / 1000;
    const work = still ? 0 : Math.sin(now / 1000 * 2 * Math.PI * 1.1 * speed);
    let left = 0.15;
    let right = -0.15;
    let lean = 0;
    let jump = 0;
    let headX = 0;
    let headTilt = 0;
    this.prop.clear();
    switch (cook.pose) {
      case 'work':
        left = 0.5 + 0.35 * work;
        right = -0.5 - 0.35 * work;
        break;
      case 'wait':
        headX = still ? 0 : 2.5 * Math.sign(toward);
        break;
      case 'lean':
        lean = 0.18 * Math.sign(toward) * Math.sin(Math.min(1, t * 2) * Math.PI / 2);
        right = -1.1;
        break;
      case 'pass-pepper':
        if (toward > 0) right = -1.6;
        else left = 1.6;
        this.prop.roundRect(toward > 0 ? 30 : -36, -40, 6, 11, 2).fill(INK);
        break;
      case 'plate-ready':
        left = 1.3;
        right = -1.3;
        this.prop.ellipse(0, -36, 14, 4).fill(0xffffff).stroke({ width: 1.2, color: 0xc9c2b2 });
        break;
      case 'high-five':
        right = -2.7;
        break;
      case 'jump':
        jump = -10 * Math.abs(Math.sin(Math.min(1, t / 0.6) * Math.PI));
        left = 2.4;
        right = -2.4;
        break;
      case 'taste':
        right = -2.2;
        headTilt = 0.15 * Math.sin(t * 6);
        break;
      case 'sweep':
        lean = 0.12 * Math.sin(t * 5);
        left = 0.8;
        this.prop.moveTo(-14, -20).lineTo(-26, 4).stroke({ width: 2, color: 0x8a5a3c });
        break;
      case 'nap':
        headTilt = 0.45;
        lean = 0.08;
        break;
    }
    this.left.rotation = left;
    this.right.rotation = right;
    this.body.rotation = lean;
    this.body.y = jump;
    this.head.x = headX;
    this.head.rotation = headTilt;
    this.hat.rotation = headTilt;
    this.hat.x = headX;
  }
}

/** How many dishes' tickets show at once. */
const TICKETS = 3;
/** The cooks are drawn at this size, standing behind the counter: their legs are hidden. */
const COOK_SCALE = 1.5;

const label = (size: number, fill: number): TextStyleOptions => ({ fontFamily: 'Georgia, "DejaVu Serif", serif', fontSize: size, fontWeight: 'bold', fill });

/** The kitchen with its cooks, in colour or printed in ink. The food and the tickets are apart: they are in the colour of their dish. */
class RoomView extends Container {
  private readonly data: Data;
  private readonly ink: boolean;
  private readonly sign = new Text({ text: '', style: label(13, 0xffffff) });
  private readonly cooks: CookView[];
  private readonly tags: Record<StepId, { box: Graphics; text: Text }>;
  private readonly worried: Partial<Record<StepId, boolean>> = {};
  private readonly fridgeDoor = new Graphics();
  private readonly steam = new Graphics();

  constructor(data: Data, words: (key: string) => string, ink: boolean) {
    super();
    this.data = data;
    this.ink = ink;
    this.addChild(this.room(words('scene.fridge')));
    this.sign.anchor.set(0.5);
    this.sign.position.set(WIDTH / 2, 11);
    this.addChild(this.sign);

    this.cooks = STEPS.map((step, i) => {
      const c = new CookView(i, words('scene.slowest'));
      c.scale.set(COOK_SCALE);
      c.position.set(STATION_X[step], COUNTER + 26);
      return c;
    });
    this.addChild(...this.cooks);
    this.addChild(this.counter());
    this.addChild(this.steam);

    this.tags = Object.fromEntries(STEPS.map((step) => {
      const word = words(`step.${step}`);
      const text = new Text({ text: word, style: label(word.length > 7 ? 11 : 13, INK) }); // Préparer keeps its margins
      text.anchor.set(0.5);
      const box = new Graphics();
      const tag = new Container();
      tag.addChild(box, text);
      tag.position.set(STATION_X[step], COUNTER + 24);
      this.addChild(tag);
      return [step, { box, text }];
    })) as Record<StepId, { box: Graphics; text: Text }>;
    for (const [a, b] of [['prep', 'cook'], ['cook', 'serve']] as const) {
      const x0 = STATION_X[a] + 36; // past the tag's edge
      const x1 = STATION_X[b] - 36;
      this.addChild(new Graphics().moveTo(x0, COUNTER + 24).lineTo(x1, COUNTER + 24).moveTo(x1 - 5, COUNTER + 19).lineTo(x1, COUNTER + 24).lineTo(x1 - 5, COUNTER + 29).stroke({ width: 2, color: PAPER }));
    }
    if (ink) printInInk(this);
  }

  /** The back wall, the shelf and the fridge: cut once, never redrawn. */
  private room(fridgeWord: string): Container {
    const room = new Container();
    const wall = new Graphics().rect(0, 0, WIDTH, COUNTER).fill(0xe3ad48);
    for (let y = 14; y < COUNTER; y += 22) {
      wall.moveTo(0, y).lineTo(WIDTH, y);
      for (let x = (y / 22) % 2 ? 0 : 22; x < WIDTH; x += 44) wall.moveTo(x, Math.max(16, y - 22)).lineTo(x, y);
    }
    wall.stroke({ width: 1, color: 0xc8902f, alpha: 0.7 });
    wall.rect(0, 0, 18, COUNTER).fill(RED).rect(WIDTH - 18, 0, 18, COUNTER).fill(RED);
    wall.rect(0, 0, WIDTH, 22).fill(TEAL);
    for (let x = 10; x < WIDTH; x += 20) wall.circle(x, 23, 5).fill(TEAL);
    wall.rect(110, 60, 150, 5).fill(0x7a4a2c);
    wall.roundRect(124, 40, 14, 20, 2).fill(0xf3f0e8).roundRect(146, 44, 18, 16, 2).fill(TEAL).roundRect(172, 42, 18, 18, 7).fill(RED);
    room.addChild(wall);
    const fridge = new Graphics()
      .roundRect(FRIDGE.x - 22 + 2, COUNTER - 150 + 3, 44, 150, 5).fill(SHADOW)
      .roundRect(FRIDGE.x - 22, COUNTER - 150, 44, 150, 5).fill(0xdfe7e6).stroke({ width: 1.5, color: 0x8ea3a1 })
      .moveTo(FRIDGE.x - 22, COUNTER - 90).lineTo(FRIDGE.x + 22, COUNTER - 90).stroke({ width: 1.5, color: 0x8ea3a1 });
    room.addChild(fridge);
    this.fridgeDoor.roundRect(0, 0, 6, 26, 2).fill(0x8ea3a1);
    this.fridgeDoor.position.set(FRIDGE.x + 12, COUNTER - 78);
    room.addChild(this.fridgeDoor);
    const word = new Text({ text: fridgeWord, style: label(9, INK) });
    word.anchor.set(0.5);
    word.position.set(FRIDGE.x, COUNTER - 130);
    room.addChild(word);
    return room;
  }

  /** The counter, with what each step works at: a board and knife, a stove, the pass where plates wait. */
  private counter(): Graphics {
    const { prep, cook, serve } = STATION_X;
    return new Graphics()
      .rect(0, COUNTER + 3, WIDTH, 6).fill(SHADOW)
      .rect(0, COUNTER, WIDTH, 50).fill(0x7a4a2c)
      .rect(0, COUNTER, WIDTH, 5).fill(0x9a6440)
      .rect(0, COUNTER + 50, WIDTH, HEIGHT - COUNTER - 50).fill(TEAL)
      // Prep: a cutting board and a knife.
      .roundRect(prep - 24 + 2, COUNTER - 5 + 2, 48, 7, 2).fill(SHADOW)
      .roundRect(prep - 24, COUNTER - 5, 48, 7, 2).fill(0xc98d52).stroke({ width: 1.2, color: 0x8a5a2c })
      .rect(prep + 10, COUNTER - 9, 14, 3).fill(0xd8dde0).rect(prep + 4, COUNTER - 9, 7, 3).fill(INK)
      // Cook: the stove, with its flame.
      .roundRect(cook - 26 + 2, COUNTER - 8 + 2, 52, 9, 2).fill(SHADOW)
      .roundRect(cook - 26, COUNTER - 8, 52, 9, 2).fill(0x3a3633)
      .poly([cook - 8, COUNTER - 8, cook - 4, COUNTER - 15, cook, COUNTER - 9, cook + 4, COUNTER - 16, cook + 8, COUNTER - 8]).fill(0xe8742c)
      // Serve: the pass, a shelf where plates wait under the lamp.
      .rect(serve + 26, COUNTER - 52, 48, 4).fill(0x8b8f91).rect(serve + 48, COUNTER - 68, 4, 16).fill(0x8b8f91)
      .poly([serve + 36, COUNTER - 68, serve + 64, COUNTER - 68, serve + 59, COUNTER - 58, serve + 41, COUNTER - 58]).fill(RED);
  }

  /** The place's name, on the awning. */
  rename(text: string): void {
    this.sign.text = text;
  }

  draw(scene: KitchenScene, state: Readonly<State>, still: boolean): void {
    const holdsBack = STEPS.indexOf(slowest(state as State, this.data) as StepId);
    this.cooks.forEach((view, i) => {
      const cook = scene.cooks[i];
      if (!cook) return;
      const speed = tempo(this.data.scene, levelOf(state.steps, cook.step));
      view.pose(cook, scene.now, speed, still, holdsBack - i);
      view.helper.visible = cook.hands > 1;
      view.flag.visible = cook.worried;
      view.flag.skew.y = cook.worried && !still ? 0.06 * Math.sin(scene.now / 140) : 0;
    });
    for (const step of STEPS) {
      const { box, text } = this.tags[step];
      const worried = scene.cooks.find((c) => c.step === step)?.worried ?? false;
      if (this.worried[step] === worried) continue;
      this.worried[step] = worried;
      const paper = this.ink ? PLAIN : worried ? RED : 0xfbf1dc;
      box.clear().roundRect(-34, -12, 68, 24, 3).fill(paper).stroke(this.ink ? { width: worried ? 2 : 1, color: INK } : { width: 1.2, color: darker(paper, 0.6) });
      text.style.fill = worried && !this.ink ? 0xffffff : INK;
    }

    // The fridge door opens while a leftover goes in or comes out.
    const atFridge = scene.pieces.some((p) => (p.legs[p.leg] === 'fridge' && p.t > 0.7) || (p.legs[p.leg] === 'back' && p.t < 0.3));
    this.fridgeDoor.x = FRIDGE.x + (atFridge ? 18 : 12);

    // Steam from the pot while soup is on.
    this.steam.clear();
    if (!still && !this.ink && levelOf(state.stations, 'soup') > 0) {
      for (let i = 0; i < 3; i++) {
        const phase = ((scene.now / 1400) + i / 3) % 1;
        this.steam.circle(STATION_X.cook - 6 + i * 6, COUNTER - 22 - phase * 30, 3 + phase * 3).fill({ color: 0xffffff, alpha: 0.5 * (1 - phase) });
      }
    }
  }
}

/** The edge of torn paper down the whole kitchen at `x`: always the same teeth, so it moves without flickering. */
function tornEdge(x: number): number[] {
  const points: number[] = [];
  for (let y = 0, k = 0; y <= HEIGHT; y += 9, k++) points.push(x + [0, 3, -2, 1, -3, 2, -1][k % 7]! * Math.min(1, x / 4), y);
  return points;
}

/** The whole scene. `draw` is called once a frame, after the scene model moved on. */
export class KitchenView extends Container {
  private readonly data: Data;
  private readonly words: (key: string) => string;
  private place = '';
  private readonly ink: RoomView;
  private readonly room: RoomView;
  /** What of the kitchen is in colour: everything left of the torn edge. */
  private readonly torn = new Graphics();
  private readonly edge = new Graphics();
  /** With less movement, the new colour fades in instead of being torn open. */
  private readonly fade = new Graphics();
  private reached = -1;
  /** The share of the kitchen in colour, from 0 to 1. */
  get inColour(): number {
    return Math.max(0, this.reached) / WIDTH;
  }
  private readonly pieces = new Container();
  private readonly pool: Container[] = [];
  private readonly shapes = new Map<string, GraphicsContext>();
  private readonly tickets: { id: string; box: Container; colour: Graphics; text: Text; width: number; drawn: number }[] = [];

  constructor(data: Data, language: Language) {
    super();
    this.data = data;
    const words = (this.words = (key: string) => data.strings[key]?.[language] ?? key);
    this.ink = new RoomView(data, words, true);
    this.room = new RoomView(data, words, false);
    this.room.mask = this.torn;
    this.addChild(this.ink, this.room, this.torn, this.edge, this.fade);
    this.addChild(this.pieces);

    // One ticket per dish that moves, in ink until the dish opens, then torn to colour. Three show at once: the newest ones.
    const rows = data.scene.dishes;
    const width = (WIDTH - 24 - (TICKETS - 1) * 8) / TICKETS;
    rows.forEach((d) => {
      const x = 0;
      const box = new Container();
      const ink = new Graphics().roundRect(x + 2, TICKET.y + 3, width, TICKET.height, 3).fill(SHADOW).roundRect(x, TICKET.y, width, TICKET.height, 3).fill(0xfffdf6).stroke({ width: 1.5, color: INK });
      const colour = new Graphics();
      const text = new Text({ text: words(`station.${d.id}`), style: label(15, INK) });
      text.anchor.set(0.5);
      text.position.set(x + width / 2, TICKET.y + TICKET.height / 2);
      box.addChild(ink, colour, text);
      this.addChild(box);
      this.tickets.push({ id: d.id, box, colour, text, width, drawn: -1 });
    });
  }

  /** Each dish of the place turns its share of the kitchen to colour, from the left: the tear goes on where it stopped. */
  private tear(scene: KitchenScene, still: boolean): void {
    const dishes = this.data.scene.dishes;
    const turned = dishes.map((d) => scene.colour[d.id] ?? 0);
    const band = WIDTH / dishes.length;
    const open = turned.filter((t) => t > 0).length * band;
    const x = still ? open : turned.reduce((a, b) => a + b, 0) * band;
    // The last dish to open fades in over the first quarter of its time.
    const fading = still ? Math.max(0, 1 - 4 * Math.min(1, ...turned.filter((t) => t > 0))) : 0;
    this.fade.visible = fading > 0;
    if (fading > 0) this.fade.clear().rect(x - band, 0, band, HEIGHT).fill({ color: PLAIN, alpha: fading });
    if (x === this.reached) return;
    this.reached = x;
    const whole = x >= WIDTH - 0.01;
    this.ink.visible = !whole;
    this.room.visible = x > 0;
    this.edge.visible = x > 0 && !whole;
    this.torn.clear();
    this.edge.clear();
    if (whole) {
      this.torn.rect(0, 0, WIDTH, HEIGHT).fill(0xffffff);
      return;
    }
    if (x <= 0) return;
    const line = tornEdge(x);
    this.torn.poly([0, 0, ...line, 0, HEIGHT]).fill(0xffffff);
    this.edge.poly(line.map((n, i) => (i % 2 ? n : n + 1.5)), false).stroke({ width: 4, ...SHADOW });
    this.edge.poly(line, false).stroke({ width: 2.5, color: 0xffffff });
  }

  private shape(shape: Shape, colour: string): GraphicsContext {
    const key = `${shape}:${colour}`;
    let ctx = this.shapes.get(key);
    if (!ctx) this.shapes.set(key, (ctx = cut(shape, hex(colour))));
    return ctx;
  }

  draw(scene: KitchenScene, state: Readonly<State>, options: Options): void {
    const still = options.motion === 'less';
    this.tear(scene, still);
    if (this.ink.visible) this.ink.draw(scene, state, still);
    if (this.room.visible) this.room.draw(scene, state, still);

    const rows = new Map(this.data.scene.dishes.map((d) => [d.id, d]));
    while (this.pool.length < scene.pieces.length) {
      const c = new Container();
      this.pool.push(c);
      this.pieces.addChild(c);
    }
    this.pool.forEach((c, i) => {
      const p = scene.pieces[i];
      c.visible = p !== undefined;
      if (!p) return;
      const row = rows.get(p.dish);
      const leg = p.legs[p.leg];
      if (!row || !leg) return;
      const shape: Shape = p.kind === 'leftover' ? row.leftover : leg === 'prep' ? row.prep : leg === 'cook' ? row.cook : row.serve;
      const stack = Math.min(3, Math.max(p.fullness, p.portions));
      const ctx = this.shape(shape, row.colour);
      while (c.children.length < 3) c.addChild(new Graphics());
      c.children.forEach((g, k) => {
        (g as Graphics).context = ctx;
        g.visible = k < stack;
        g.position.set(k * 3, -k * 4);
      });
      const at = along(leg, p.t);
      c.position.set(at.x, at.y);
      c.scale.set(p.kind === 'leftover' ? 0.8 : 1);
    });

    const open = this.tickets.filter((t) => levelOf(state.stations, t.id) > 0).length;
    const from = Math.max(0, Math.min(open, this.tickets.length) - TICKETS);
    this.tickets.forEach((t, i) => {
      t.box.visible = i >= from && i < from + TICKETS;
      t.box.x = 12 + (i - from) * (t.width + 8);
      const turned = scene.colour[t.id] ?? 0;
      const done = still && turned > 0 ? 1 : turned;
      const row = rows.get(t.id);
      if (done === t.drawn) return;
      t.drawn = done;
      t.colour.clear();
      if (row && done > 0) {
        const x = 0;
        const w = t.width * done;
        // A torn edge, as if the coloured paper were pulled across the ink one.
        if (done >= 1) t.colour.roundRect(x, TICKET.y, t.width, TICKET.height, 3);
        else {
          // Each corner once: the torn edge starts below the top corner, as a point given twice sends a line across a phone's screen.
          // Its teeth never reach past the left side, which would cross the outline while the colour is still thin.
          const tooth = Math.min(4, w);
          const points = [x, TICKET.y, x + w, TICKET.y];
          for (let y = 5; y <= TICKET.height; y += 5) points.push(x + w - ((y / 5) % 2) * tooth, TICKET.y + y);
          t.colour.poly([...points, x, TICKET.y + TICKET.height]);
        }
        t.colour.fill(hex(row.colour)).stroke({ width: 1.5, color: darker(hex(row.colour), 0.6) });
      }
      t.text.style.fill = row && done >= 0.5 ? readable(hex(row.colour)) : INK;
    });

    // The place's name, on the awning.
    const place = placeAt(this.data, state.place).id;
    if (place !== this.place) {
      this.place = place;
      for (const r of [this.ink, this.room]) r.rename(this.words(`place.${place}`));
    }
  }
}
