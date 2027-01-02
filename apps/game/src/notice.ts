// A small notice above the kitchen: what time away gave, and anything the player must know about saving.
// It only reads the session; its one button either says "seen" or asks the session to start again, as the player chose.
import { compare, num } from '@leftover-lane/num';
import { amount, type Words } from './menus/format.ts';
import type { Away, Problem, Session } from './session.ts';

/** `seen` closes the notice; `start again` keeps the new game after a save that couldn't be read. */
export type Does = 'seen' | 'start again';
export type Notice = { lines: string[]; button: { label: string; does: Does } | null };

/** Hours and minutes, cut: 2 h 05 min, or 45 min under an hour. */
export function duration(ms: number, words: Words): string {
  const minutes = Math.floor(ms / 60_000);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? words('time.hours-minutes', { h, m: String(m).padStart(2, '0') }) : words('time.minutes', { m });
}

const PROBLEM: Record<Exclude<Problem, null>, { text: string; button: Does | null }> = {
  broken: { text: 'notice.broken', button: 'start again' },
  'start failed': { text: 'notice.start-failed', button: 'start again' },
  newer: { text: 'notice.newer', button: null },
  'not saving': { text: 'notice.not-saving', button: null },
  reloaded: { text: 'notice.reloaded', button: 'seen' },
  'older copy': { text: 'notice.older-copy', button: 'seen' },
  found: { text: 'notice.found', button: 'seen' },
};
const LABEL = { 'start again': 'notice.start-again', seen: 'notice.seen' } as const;

/** Null when there is nothing to say. A problem comes first: its button matters more than closing the earnings. */
export function noticeOf({ away, problem }: { away: Away | null; problem: Problem }, words: Words): Notice | null {
  const lines: string[] = [];
  if (problem) lines.push(words(PROBLEM[problem].text));
  if (away && away.paid > 0) {
    const earned = compare(away.coins, num(0)) > 0;
    // Nothing cooked by itself: "0 coins" would read like a fault.
    lines.push(earned ? words('notice.away', { n: amount(away.coins, words), time: duration(away.paid, words) }) : words('notice.idle', { time: duration(away.paid, words) }));
  }
  if (away && away.held >= 60_000) lines.push(words('notice.held', { time: duration(away.held, words) }));
  if (lines.length === 0) return null;
  const does = problem ? PROBLEM[problem].button : 'seen';
  return { lines, button: does ? { label: words(LABEL[does]), does } : null };
}

/** The notice on the page, filled again with the menus. It uses the menus' styles (menus/dom.ts). */
export class NoticeView {
  readonly box = document.createElement('section');
  private readonly text = document.createElement('div');
  private readonly button = document.createElement('button');
  private readonly session: Pick<Session, 'away' | 'problem' | 'seen' | 'startAgain'>;
  private readonly words: Words;
  private does: Does | null = null;
  private busy = false;

  constructor(session: Pick<Session, 'away' | 'problem' | 'seen' | 'startAgain'>, words: Words) {
    this.session = session;
    this.words = words;
    this.box.className = 'll-panel ll-notice';
    this.box.setAttribute('role', 'status');
    this.box.style.cssText = 'margin:0 12px 12px;display:flex;flex-direction:column;gap:8px';
    this.text.className = 'll-small';
    this.button.type = 'button';
    this.button.className = 'll-btn';
    this.button.addEventListener('click', () => void this.press());
    this.box.append(this.text, this.button);
    this.render();
  }

  private async press() {
    if (this.busy) return;
    if (this.does === 'seen') this.session.seen();
    if (this.does === 'start again') {
      this.busy = true;
      await this.session.startAgain();
      this.busy = false;
    }
    this.render();
  }

  render(): void {
    const n = noticeOf(this.session, this.words);
    this.box.hidden = n === null;
    if (!n) return;
    const text = n.lines.join('\n');
    if (this.text.textContent !== text) this.text.textContent = text;
    this.text.style.whiteSpace = 'pre-line';
    this.button.hidden = n.button === null;
    this.does = n.button?.does ?? null;
    if (n.button && this.button.textContent !== n.button.label) this.button.textContent = n.button.label;
    this.button.disabled = this.busy;
  }
}
