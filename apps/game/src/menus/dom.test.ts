// @vitest-environment happy-dom
// The menus on a page: a tap sends one action, a disabled button sends none, the clean-out asks a second tap,
// and every button tells a screen reader what it acts on.
import { data } from '@leftover-lane/data';
import { num } from '@leftover-lane/num';
import { type Action, apply, newGame, type State } from '@leftover-lane/rules';
import { afterEach, expect, test, vi } from 'vitest';
import { MenusView } from './dom.ts';
import { wordsFor } from './format.ts';

const words = wordsFor(data, 'en');
/** A page with the menus, playing a game that the sent actions change. */
function page(start: State) {
  let state = start;
  const sent: Action[] = [];
  const view = new MenusView(data, words, () => state, (a) => {
    sent.push(a);
    state = apply(state, a, data).state;
  });
  document.body.append(view.top, view.order, view.panels);
  view.render();
  const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('button')].filter((b) => !b.hidden);
  const named = (name: RegExp) => buttons().find((b) => name.test(b.getAttribute('aria-label') ?? ''));
  return { view, sent, buttons, named, get state() { return state; } };
}
afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

test('a tap on the ticket sends one tap, and a button that is off sends nothing', () => {
  const p = page(newGame(data, 1));
  p.named(/^Toast, Cook by hand/)?.click();
  expect(p.sent).toEqual([{ type: 'tap' }]);
  const poor = page({ ...newGame(data, 1), coins: num(0), earned: num(100) });
  const buy = poor.named(/^Toast, Open/);
  expect(buy?.disabled).toBe(true);
  buy?.click();
  expect(poor.sent).toEqual([]);
});

test('every button that buys something names it for a screen reader', () => {
  const p = page({ ...newGame(data, 1), coins: num(1e30), earned: num(1e30), stars: num(1) });
  const unnamed = p.buttons().filter((b) => b.closest('.ll-row, .ll-step') && !/^[^,]+, .+/.test(b.getAttribute('aria-label') ?? ''));
  expect(unnamed.map((b) => b.textContent)).toEqual([]);
  expect(p.named(/^Prep, Faster, /)).toBeDefined();
});

test('the clean-out needs a second tap within eight seconds', () => {
  vi.useFakeTimers();
  // Enough earned that the clean-out is open, with every piece of the screen shown.
  const p = page({ ...newGame(data, 1), coins: num(1e30), earned: num(1e40), stars: num(1) });
  const go = () => p.buttons().find((b) => b.closest('.ll-postcard'));
  expect(go()?.disabled).toBe(false);
  go()?.click();
  expect(p.sent).toEqual([]);
  vi.advanceTimersByTime(9000);
  p.view.render();
  go()?.click();
  expect(p.sent).toEqual([]); // the first tap ran out: this one asks again
  go()?.click();
  expect(p.sent).toEqual([{ type: 'clean out' }]);
});

test('a button that is not there is not seen either: the style of buttons never beats "hidden"', () => {
  const p = page({ ...newGame(data, 1), coins: num(1e30), earned: num(1e30), stars: num(1), cards: ['label-maker'] });
  const owned = [...p.view.panels.querySelectorAll<HTMLButtonElement>('.ll-row button')].filter((b) => b.hidden);
  expect(owned.length).toBeGreaterThan(0);
  for (const b of owned) expect(getComputedStyle(b).display).toBe('none');
});

test('after a clean-out, the screen says where the player is and how its rule works, until they read it', () => {
  const p = page({ ...newGame(data, 1), coins: num(1e30), earned: num(1e40), stars: num(1) });
  const arrival = document.querySelector<HTMLElement>('.ll-arrival')!;
  expect(arrival.hidden).toBe(true);
  const go = () => p.buttons().find((b) => b.closest('.ll-postcard'));
  expect(document.querySelector('.ll-postcard')?.textContent).toContain('Next place: Bakery');
  go()?.click();
  go()?.click();
  expect(arrival.hidden).toBe(false);
  expect(arrival.textContent).toContain('New place: Bakery');
  expect(arrival.textContent).toContain('Dough rests in the oven');
  arrival.querySelector('button')?.click();
  expect(arrival.hidden).toBe(true);
  expect(document.activeElement?.className).toContain('ll-tap');
});

test('before the upgrades open, their panel only says what opens them, with no button but the tap', () => {
  const p = page(newGame(data, 1));
  const panel = document.querySelector<HTMLElement>('.ll-soon');
  expect(panel?.hidden).toBe(false);
  expect(panel?.textContent).toContain('Cook by hand to earn 12 coins');
  expect([...panel!.querySelectorAll('button')].filter((b) => !b.hidden)).toEqual([]);
  for (let i = 0; i < 48; i++) document.querySelector<HTMLButtonElement>('.ll-tap')!.click();
  p.view.render();
  expect(document.querySelector('.ll-soon')).toBeNull();
  expect(p.named(/toast/i)).toBeDefined();
});
