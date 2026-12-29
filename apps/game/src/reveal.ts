// The screen starts almost empty and grows (docs/GAME-DESIGN.md#the-first-ten-minutes).
// What shows is worked out from the game alone, each time: nothing about it is saved.
import type { Data } from '@leftover-lane/data';
import { atLeast, compare } from '@leftover-lane/num';
import { isOpen, levelOf, type State } from '@leftover-lane/rules';

export type Piece = Data['reveal']['pieces'][number];
export type PieceId = Piece['id'];

/** Whether a piece's condition holds. Each one only ever goes one way within a place. */
function holds(state: State, data: Data, when: Piece['when']): boolean {
  switch (when.kind) {
    case 'start':
      return true;
    case 'earned':
      return atLeast(state.earned, when.coins);
    case 'level':
      return levelOf(state.stations, when.station) >= when.level;
    case 'open':
      return isOpen(state, data, when.station);
    case 'card':
      return state.cards.includes(when.card);
  }
}

/** The pieces of the screen that show, in the table's order. After a first clean-out, all of them. */
export function shown(state: State, data: Data): PieceId[] {
  const pieces = data.reveal.pieces;
  if (compare(state.stars, 0) > 0) return pieces.map((p) => p.id);
  return pieces.filter((p) => holds(state, data, p.when)).map((p) => p.id);
}

/** The dishes the shown pieces bring into the upgrade row, in the table's order. */
export function dishesOf(ids: readonly PieceId[], data: Data): string[] {
  return data.reveal.pieces.flatMap((p) => (p.dish !== undefined && ids.includes(p.id) ? [p.dish] : []));
}

/** How far from the design's time a piece may first show: the larger of the share and the seconds. */
export function tolerance(data: Data, designSeconds: number): number {
  const t = data.reveal.tolerance;
  return Math.max(t.share * designSeconds, t.seconds);
}
