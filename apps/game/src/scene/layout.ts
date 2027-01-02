// Where things stand in the kitchen, in the scene's own units: 360 wide, as a phone in portrait, and low enough that
// two upgrades still show under it on a screen 800 high.
// Kept apart from the drawing, so that a test can follow a piece along the counter without a screen.
import type { Leg, StepId } from './model.ts';

export const WIDTH = 360;
export const HEIGHT = 306;
/** The top of the counter, where the pieces slide. */
export const COUNTER = 200;
export const STATION_X: Record<StepId, number> = { prep: 92, cook: 186, serve: 280 };
export const FRIDGE = { x: 30, y: COUNTER - 64 };
/** The dishes' tickets, on the front of the counter. */
export const TICKET = { y: COUNTER + 58, height: 40 };
/** Where the plates leave: the diners, past the right edge of the counter. */
export const OUT = { x: 348, y: COUNTER - 6 };

type Point = { x: number; y: number };
const ON_COUNTER = COUNTER - 10;

/** Start, end and height of the arc of each leg. A leftover for a dish goes to that dish's prep board. */
function ends(leg: Leg): { from: Point; to: Point; lift: number } {
  switch (leg) {
    case 'prep':
      return { from: { x: STATION_X.prep, y: ON_COUNTER }, to: { x: STATION_X.cook, y: ON_COUNTER }, lift: 8 };
    case 'cook':
      return { from: { x: STATION_X.cook, y: ON_COUNTER }, to: { x: STATION_X.serve, y: ON_COUNTER }, lift: 14 };
    case 'serve':
      return { from: { x: STATION_X.serve, y: ON_COUNTER }, to: OUT, lift: 4 };
    case 'fridge':
      return { from: { x: STATION_X.serve, y: ON_COUNTER }, to: FRIDGE, lift: 70 };
    case 'back':
      return { from: FRIDGE, to: { x: STATION_X.prep, y: ON_COUNTER }, lift: 24 };
  }
}

/** Eases in and out, so a piece is lifted, carried and set down rather than sliding at one speed. */
const ease = (t: number) => t * t * (3 - 2 * t);

/** Where a piece is, `t` of the way along `leg`. */
export function along(leg: Leg, t: number): Point {
  const { from, to, lift } = ends(leg);
  const e = ease(Math.min(1, Math.max(0, t)));
  return { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e - lift * Math.sin(Math.PI * e) };
}
