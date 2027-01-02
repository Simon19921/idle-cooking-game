// The game in the browser: the saved kitchen, or a new one that grows, as in the design's first ten minutes (WO-13).
// The coins and the order on top, then the kitchen scene, then the menus; all only read the game, and every tap goes to the rules as an action.
import { data, type Language } from '@leftover-lane/data';
import { type Action, slowest } from '@leftover-lane/rules';
import type { Storage } from '@leftover-lane/services';
import { Application } from 'pixi.js';
// PixiJS writes some of its code while it runs; a page that forbids that (the private link, the Android app later) needs this version.
import 'pixi.js/unsafe-eval';
import { holdTheGame } from './lock.ts';
import { FrameClock, Loop } from './loop.ts';
import { MenusView } from './menus/dom.ts';
import { wordsFor } from './menus/format.ts';
import { NoticeView } from './notice.ts';
import { KitchenView } from './scene/draw.ts';
import { HEIGHT, WIDTH } from './scene/layout.ts';
import { KitchenScene, type Options } from './scene/model.ts';
import { browserClock, payClosedPage } from './services.ts';
import { soundOf, Sounds } from './sound.ts';
import { startSession, watchPage } from './session.ts';
import { webStorage } from './storage.ts';

/** How often the menus are filled again, in milliseconds: about four times a second. */
const MENUS_EVERY_MS = 250;
/** Frames a second while the kitchen shows, and before it does: then only the game moves, and nothing is drawn. */
const FPS_KITCHEN = 60;
const FPS_NO_KITCHEN = 10;
/** Where the "less movement" choice is kept: outside the saved game's files (storage.ts names them leftover-lane/...). */
const LESS_KEY = 'leftover-lane.less-movement';
const SOUND_KEY = 'leftover-lane.sound';

const query = new URLSearchParams(location.search);
const language: Language = (query.get('lang') ?? navigator.language).startsWith('fr') ? 'fr' : 'en';
const words = wordsFor(data, language);
document.documentElement.lang = language;

const recall = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const remember = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Not kept: the choice still holds for this visit.
  }
};
const remembered = recall(LESS_KEY);
const options: Options = {
  motion: query.has('less') || remembered === 'less' || (remembered === null && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'less' : 'full',
  light: query.has('light'),
};

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('index.html has no #app');
document.body.style.cssText = 'margin:0;background:#f1e6cf';
root.style.cssText = 'margin:0 auto;max-width:480px;font:1rem Georgia,serif;color:#2b1c18';

// One game at a time: a second tab waits here until the first one is closed, then plays on from its save.
const other = document.createElement('p');
other.style.cssText = 'padding:24px 12px';
await holdTheGame((navigator as Navigator & { locks?: Parameters<typeof holdTheGame>[0] }).locks, () => {
  other.textContent = words('page.other-tab');
  root.append(other);
});
other.remove();

// The saved game, kept in the browser's storage. A browser that refuses storage (some private windows) plays on, unsaved, and says so.
let storage: Storage | null = null;
try {
  storage = webStorage(localStorage);
} catch {
  storage = null;
}
// The seed only decides the guests' tips of a new game: any number will do.
const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
const game = await startSession({ storage, clock: browserClock, data, payClosedPage, seed });
const loop = new Loop(game.start, data);
game.play(loop);
watchPage(game, { win: window, doc: document });
const sounds = new Sounds(recall(SOUND_KEY) === 'on');
const act = (action: Action) => {
  if (!loop.act(action)) sounds.play(soundOf(action));
};

const scene = new KitchenScene(data);
const app = new Application();
await app.init({ width: WIDTH, height: HEIGHT, background: 0xf1e6cf, antialias: true, resolution: Math.max(1, devicePixelRatio), autoDensity: true });
const view = new KitchenView(data, language);
app.stage.addChild(view);

app.canvas.style.cssText = 'display:block;width:100%;height:auto;touch-action:manipulation';
// The drawing says nothing to a screen reader: a line of text says what matters in it, the step that holds the line back.
app.canvas.setAttribute('aria-hidden', 'true');
const told = document.createElement('p');
told.className = 'll-sr';

const menus = new MenusView(data, words, () => loop.state, act);
const notice = new NoticeView(game, words);

// The settings show with the kitchen: nothing moves before.
const settings = document.createElement('div');
const setting = (key: string, on: boolean, change: (on: boolean) => void) => {
  const row = document.createElement('label');
  row.className = 'll-setting';
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = on;
  box.addEventListener('change', () => change(box.checked));
  row.append(box, words(key));
  settings.append(row);
};
setting('setting.sound', sounds.on, (on) => {
  sounds.on = on;
  sounds.play('coin'); // so that the player hears what was turned on
  remember(SOUND_KEY, on ? 'on' : 'off');
});
setting('setting.less-movement', options.motion === 'less', (on) => {
  options.motion = on ? 'less' : 'full';
  remember(LESS_KEY, options.motion);
});
// The order stays above the kitchen: when the kitchen appears, the button being tapped does not move.
root.append(menus.top, notice.box, menus.order, app.canvas, told, menus.panels, settings);

let kitchen = false;
const refresh = () => {
  const m = menus.render();
  notice.render();
  kitchen = m.kitchen;
  // `hidden` alone loses to the inline display rule of the canvas.
  app.canvas.style.display = m.kitchen ? 'block' : 'none';
  settings.style.display = m.kitchen ? '' : 'none';
  told.textContent = m.kitchen ? `${m.place.here}. ${words('scene.slowest')}: ${words(`step.${slowest(loop.state, data)}`)}` : '';
  app.ticker.maxFPS = m.kitchen ? FPS_KITCHEN : FPS_NO_KITCHEN;
};
refresh();
// Hidden, nothing changes on screen: the menus wait for the page to show again.
setInterval(() => document.visibilityState !== 'hidden' && refresh(), MENUS_EVERY_MS);

// Game time comes from the page's clock: PixiJS caps a frame's time at 100 ms, which would slow the game on a slow phone.
// Hidden time is not play: the session pays it as time away when the page shows, so the frame clock starts again there.
const frames = new FrameClock();
frames.reset(performance.now());
document.addEventListener('visibilitychange', () => document.visibilityState !== 'hidden' && frames.reset(performance.now()));
window.addEventListener('pageshow', () => frames.reset(performance.now()));

// A slow phone gets the lighter scene by itself: frames slower than the table's limit, over two seconds.
let slow = 0;
app.ticker.add((ticker) => {
  // A browser that still draws a hidden page: that time is paid as time away on return, never as play too.
  if (document.visibilityState === 'hidden') return frames.reset(performance.now());
  const ms = frames.take(performance.now());
  slow = kitchen && ticker.elapsedMS > data.scene.pieces.slowFrameMs ? slow + ms : 0;
  if (slow > 2000) options.light = true;
  loop.advance(ms);
  if (frames.missed > 0) void game.missed(frames.missed);
  if (!kitchen) return;
  scene.update(loop.state, loop.flow, ms, options);
  view.draw(scene, loop.state, options);
});
