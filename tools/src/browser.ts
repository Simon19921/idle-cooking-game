// npm run browser [-- folder]: plays the built game in a real browser at the order's phone size (360 × 800).
// It plays the first ten minutes by pressing only what the screen shows, closes the page on the way, and measures the
// script of a frame in a strong kitchen. Not part of `npm run check`: it needs Playwright and its Chromium, which a
// cloud session has. With a folder, it leaves the pictures there for the screen review.
/// <reference lib="dom" />
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { data } from '@leftover-lane/data';
import { num } from '@leftover-lane/num';
import { type Action, apply, newGame, step, type State, TICKS } from '@leftover-lane/rules';
import { decode, encode } from '@leftover-lane/save';
import { build, preview } from 'vite';
import { finish, root } from './files.ts';

/** The part of Playwright used here: it is not a package of the project. */
type Page = {
  goto(url: string): Promise<unknown>;
  evaluate<T, A>(run: (arg: A) => T, arg: A): Promise<T>;
  screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown>;
  waitForTimeout(ms: number): Promise<void>;
  waitForSelector(selector: string): Promise<unknown>;
  on(event: string, heard: (x: { message?: string; text?(): string; type?(): string }) => void): void;
  clock: { install(o: { time: number }): Promise<void>; fastForward(ms: number): Promise<void> };
  close(): Promise<void>;
  context(): Context;
};
type Context = {
  newPage(): Promise<Page>;
  newCDPSession(page: Page): Promise<{ send(method: string): Promise<{ metrics: { name: string; value: number }[] }> }>;
  close(): Promise<void>;
};
type Browser = { newContext(o: object): Promise<Context>; close(): Promise<void> };

// One pixel a point: there is no graphics card here, and twice as sharp takes four times the drawing without checking more.
const PHONE = { viewport: { width: 360, height: 800 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true };
const SAVES = 'leftover-lane/';
const FRAME_MS = 8;
const folder = process.argv[2];
const problems: string[] = [];

let chromium: { launch(): Promise<Browser> };
try {
  ({ chromium } = createRequire(import.meta.url)('playwright') as { chromium: { launch(): Promise<Browser> } });
} catch {
  console.error('browser: Playwright is not here. A Claude cloud session has it (NODE_PATH points at it).');
  process.exit(1);
}

const game = join(root, 'apps/game');
await build({ root: game, logLevel: 'warn', build: { target: 'es2023' } });
const server = await preview({ root: game, appType: 'mpa', preview: { port: 0, host: '127.0.0.1' }, logLevel: 'warn' });
const url = server.resolvedUrls?.local[0] ?? '';
const browser = await chromium.launch();

const picture = async (page: Page, name: string) => {
  if (!folder) return;
  mkdirSync(folder, { recursive: true });
  await page.screenshot({ path: join(folder, `${name}.png`), fullPage: true });
};
const listen = (page: Page) => {
  page.on('pageerror', (e) => problems.push(`the page stopped on: ${e.message}`));
  page.on('console', (m) => m.type?.() === 'error' && problems.push(`the page complained: ${m.text?.()}`));
};
/** The newest game the page saved. */
async function savedGame(page: Page): Promise<State | undefined> {
  const texts = await page.evaluate((prefix) => Object.keys(localStorage).filter((k) => k.startsWith(prefix)).sort().map((k) => localStorage.getItem(k) ?? ''), SAVES);
  for (const t of texts.reverse()) {
    const read = decode(t);
    if (read.kind === 'ok') return read.saved.state;
  }
  return undefined;
}
/** What no screen may have: a button without a word, a word cut by its box, or a page wider than the phone. */
async function look(page: Page, name: string) {
  const faults = await page.evaluate(() => {
    const shown = (e: HTMLElement) => e.offsetParent !== null;
    const all = [...document.querySelectorAll<HTMLElement>('#app *')].filter((e) => shown(e) && !e.closest('.ll-sr'));
    const wide = document.documentElement.scrollWidth - innerWidth;
    return [
      ...all.filter((e) => e.tagName === 'BUTTON' && !e.innerText.trim()).map(() => 'a button without a word'),
      ...all.filter((e) => e.tagName === 'BUTTON' && (e.offsetHeight < 48 || e.offsetWidth < 48)).map((e) => `a button under 48 px: ${e.innerText}`),
      ...all.filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && getComputedStyle(e).display !== 'inline').map((e) => `cut off: ${e.innerText.slice(0, 40)}`),
      ...(wide > 0 ? [`the page is ${wide} px wider than the phone`] : []),
    ];
  }, undefined);
  problems.push(...[...new Set(faults)].map((f) => `${name}: ${f}`));
  await picture(page, name);
}
/** Runs in the page: one look at the screen and at most one press, as a player would. Gives the panels it saw. */
function lookAndPress() {
  const open = [...document.querySelectorAll<HTMLElement>('.ll-panel')].filter((p) => !p.hidden);
  const buttons = (p: Element | undefined, pick = '.ll-btn') => [...(p?.querySelectorAll<HTMLButtonElement>(pick) ?? [])].filter((b) => !b.hidden && !b.disabled);
  const rows = [...document.querySelectorAll<HTMLElement>('.ll-panel .ll-row')].filter((r) => r.offsetParent);
  const dishes = rows.filter((r) => r.parentElement?.parentElement === open[1]);
  const cards = rows.filter((r) => r.querySelector('.ll-joke'));
  // First a card, then the newest dish, then a step of the line, and the hand while nothing cooks.
  const wish = [...cards.flatMap((r) => buttons(r)), ...dishes.reverse().flatMap((r) => buttons(r)), ...buttons(document.querySelector('.ll-step.slow') ?? undefined)][0];
  // The bar of the panel that says what opens the upgrades is not the fridge's.
  const meters = [...document.querySelectorAll<HTMLElement>('.ll-meter')].filter((m) => !m.closest('.ll-soon'));
  const rate = document.querySelector('.ll-top small')?.textContent ?? '';
  if (wish) wish.click();
  else if (!rate) document.querySelector<HTMLButtonElement>('.ll-tap')?.click();
  return { tapTop: document.querySelector('.ll-tap')?.getBoundingClientRect().top ?? 0, dishes: dishes.length, line: !!document.querySelector<HTMLElement>('.ll-steps')?.offsetParent, fridge: meters.some((m) => m.offsetParent), cards: cards.length, goals: !!document.querySelector<HTMLElement>('.ll-postcard')?.offsetParent };
}

/** How far from its design time a piece may show, in seconds. */
const roomFor = (designSeconds: number) => Math.max(data.reveal.tolerance.seconds, designSeconds * data.reveal.tolerance.share);

/** The first ten minutes, on the browser's own clock moved by hand, so that they take seconds. */
async function firstTenMinutes(lang: string) {
  const context = await browser.newContext({ ...PHONE, locale: lang });
  let page = await context.newPage();
  listen(page);
  await page.clock.install({ time: Date.UTC(2027, 0, 4, 18) });
  await page.goto(`${url}?lang=${lang}`);
  await page.waitForSelector('.ll-tap');
  let tapTop: number | undefined;
  let played = 0;
  const seen: Record<string, number> = { ticket: 0 };
  await look(page, `${lang}-ticket`);
  // Eleven minutes, then on to the latest moment the reveal table allows: the guests' tips differ from game to game.
  const latest = Math.max(...data.reveal.pieces.map((p) => p.designSeconds + roomFor(p.designSeconds)));
  for (let ms = 0; ms < 660_000 || (ms <= latest * 1000 && data.reveal.pieces.some((p) => !(p.id in seen))); ms += 500) {
    const s = await page.evaluate(lookAndPress, undefined);
    const now = { upgrades: s.dishes > 0, soup: s.dishes > 1, line: s.line, roast: s.dishes > 2, fridge: s.fridge, card: s.cards > 0, goals: s.goals };
    tapTop ??= s.tapTop;
    if (s.tapTop !== tapTop) problems.push(`${lang}: "Cook by hand" moved by ${s.tapTop - tapTop} px under the finger at ${ms / 1000} s`);
    tapTop = s.tapTop;
    for (const [piece, there] of Object.entries(now)) {
      if (!there || piece in seen) continue;
      seen[piece] = ms / 1000;
      await look(page, `${lang}-${piece}`);
    }
    played += 500;
    await page.clock.fastForward(500); // one frame: the game counts the whole half second
  }
  await look(page, `${lang}-eleven-minutes`);
  for (const percent of [150, 200]) {
    await page.evaluate((p) => void (document.documentElement.style.fontSize = `${p}%`), percent);
    await look(page, `${lang}-text-${percent}`);
  }
  await page.evaluate(() => void (document.documentElement.style.fontSize = ''), undefined);

  for (const p of data.reveal.pieces) {
    const at = seen[p.id];
    const room = roomFor(p.designSeconds);
    if (at === undefined) problems.push(`${lang}: "${p.id}" never showed in ${latest / 60} minutes`);
    else if (Math.abs(at - p.designSeconds) > room) problems.push(`${lang}: "${p.id}" showed at ${at} s, not within ${room} s of ${p.designSeconds} s`);
  }
  const order = Object.keys(seen);
  if (order.join() !== data.reveal.pieces.map((p) => p.id).join()) problems.push(`${lang}: the pieces showed in the order ${order.join(', ')}`);
  console.log(`first ten minutes (${lang}): ${Object.entries(seen).map(([k, v]) => `${k} ${v} s`).join(', ')}`);

  // Closed without a word, between two regular saves: the next page goes on from the same coins.
  await page.evaluate(lookAndPress, undefined);
  const coins = () => page.evaluate(() => document.querySelector('.ll-top')?.textContent ?? '', undefined);
  const before = await coins();
  await page.close();
  page = await context.newPage();
  listen(page);
  await page.goto(`${url}?lang=${lang}`);
  await page.waitForSelector('.ll-tap');
  const after = await coins();
  const kept = await savedGame(page);
  console.log(`closed and opened again (${lang}): "${before}", then "${after}"`);
  // What was really played, less two seconds: the clock also runs a little between two steps.
  const least = (played / 1000 - 2) * TICKS;
  if (!kept || kept.ticks < least) problems.push(`${lang}: the game was closed after ${played / 1000} s and came back with ${(kept?.ticks ?? 0) / TICKS} s`);
  await context.close();
}

/** Closes the page right after a tap, again and again: each tap must still be there on opening it again. */
async function closeAtAnyMoment() {
  const context = await browser.newContext(PHONE);
  const coins = (page: Page) => page.evaluate(() => Number.parseFloat(document.querySelector('.ll-top')?.textContent ?? ''), undefined);
  const tap = (data.stations.stations[0]?.income ?? 0) * data.kitchen.handmade;
  for (let round = 0; round < 8; round++) {
    const page = await context.newPage();
    listen(page);
    await page.goto(`${url}?lang=en`);
    await page.waitForSelector('.ll-tap');
    const found = await coins(page);
    if (found !== round * tap) problems.push(`closed right after tap ${round}, the page came back with ${found} coins`);
    await page.waitForTimeout(round * 130);
    await page.evaluate(() => document.querySelector<HTMLButtonElement>('.ll-tap')?.click(), undefined);
    await page.close();
  }
  await context.close();
}

/** Every dish strong, with fast steps: the busiest kitchen of a place. */
function strongKitchen(): State {
  let s: State = { ...newGame(data, 3), coins: num(1e30), earned: num(1e30) };
  const all: Action[] = [
    ...data.stations.stations.slice(0, data.stations.tour.dishes).flatMap((d) => Array.from({ length: 10 }, (): Action => ({ type: 'buy station', id: d.id, amount: 10 }))),
    ...data.steps.flatMap((x) => Array.from({ length: 8 }, (): Action => ({ type: 'buy step', id: x.id }))),
  ];
  for (const a of all) s = apply(s, a, data).state;
  return step(s, 3000, data);
}

/** The script of a frame, in the busiest kitchen, on the real clock: drawn by software here, so only the script counts. */
async function frameCost() {
  const context = await browser.newContext(PHONE);
  let page = await context.newPage();
  listen(page);
  await page.goto(`${url}?lang=en`);
  await page.waitForSelector('.ll-tap');
  await page.close(); // it saves as it closes; then its save is given a strong kitchen
  const text = await otherPage(context);
  const read = decode(text.value);
  if (read.kind !== 'ok') throw new Error(`the page's own save is ${read.kind}`);
  page = await context.newPage();
  await page.goto(`${url}blank.txt`); // no such page: the same storage, without the game
  await page.evaluate(([name, value]) => localStorage.setItem(name!, value!), [text.name, encode({ ...read.saved, state: strongKitchen() })]);
  listen(page);
  await page.goto(`${url}?lang=en`);
  await page.waitForSelector('canvas');
  await page.waitForTimeout(3000);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  const script = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'ScriptDuration')?.value ?? 0;
  const count = () => page.evaluate(() => new Promise<number>((done) => {
    let n = 0;
    const end = performance.now() + 5000;
    const next = () => (n++, performance.now() < end ? requestAnimationFrame(next) : done(n));
    requestAnimationFrame(next);
  }), undefined);
  const from = await script();
  const frames = await count();
  const ms = ((await script()) - from) * 1000 / frames;
  console.log(`a frame of the busiest kitchen: ${ms.toFixed(1)} ms of script, over ${frames} frames`);
  if (!(ms < FRAME_MS)) problems.push(`a frame costs ${ms.toFixed(1)} ms of script, not under ${FRAME_MS} ms`);
  await look(page, 'en-strong');
  // Moves on to the next place: the second tap says yes, and the screen welcomes the player there.
  for (let i = 0; i < 2; i++) await page.evaluate(() => document.querySelector<HTMLButtonElement>('.ll-postcard .ll-btn')?.click(), undefined);
  await page.waitForTimeout(500);
  const arrived = await page.evaluate(() => ({ there: !!document.querySelector<HTMLElement>('.ll-arrival')?.offsetParent, top: scrollY }), undefined);
  if (!arrived.there || arrived.top !== 0) problems.push(`after moving on, the welcome ${arrived.there ? 'shows' : 'does not show'} and the page is ${arrived.top} px down`);
  await look(page, 'en-arrival');
  await context.close();
}
/** The newest saved file, read from a page of the same address that doesn't run the game. */
async function otherPage(context: Context): Promise<{ name: string; value: string }> {
  const page = await context.newPage();
  await page.goto(`${url}blank.txt`);
  const found = await page.evaluate((prefix) => {
    const name = Object.keys(localStorage).filter((k) => k.startsWith(prefix)).sort().at(-1) ?? '';
    return { name, value: localStorage.getItem(name) ?? '' };
  }, SAVES);
  await page.close();
  return found;
}

try {
  await Promise.all([firstTenMinutes('en'), firstTenMinutes('fr'), closeAtAnyMoment()]);
  await frameCost(); // alone, so that nothing else slows it
} finally {
  await browser.close();
  await server.close();
}
finish('browser', problems, 'the first ten minutes play in their order and at their times, and a closed page loses nothing');
