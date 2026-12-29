// The game in the browser: a new kitchen that grows, as in the design's first ten minutes (WO-13).
// The kitchen scene above, the menus below; both only read the game, and every tap goes to the rules as an action.
import { data, type Language } from '@leftover-lane/data';
import { type Action, newGame, type State } from '@leftover-lane/rules';
import { Application } from 'pixi.js';
import { Loop } from './loop.ts';
import { MenusView } from './menus/dom.ts';
import { wordsFor } from './menus/format.ts';
import { KitchenView } from './scene/draw.ts';
import { HEIGHT, WIDTH } from './scene/layout.ts';
import { KitchenScene, type Options } from './scene/model.ts';

/**
 * WHERE A SAVE SESSION PLUGS IN (WO-07): it gives the game to start from, and is told after each action the rules took.
 * Until it exists, every visit is a new game and nothing is kept.
 */
export type Session = {
  readonly start: State;
  acted(state: Readonly<State>, action: Action): void;
};
export function session(): Session {
  // The seed only decides the guests' tips: any number will do.
  const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
  return { start: newGame(data, seed), acted: () => undefined };
}

/** How often the menus are filled again, in milliseconds: about four times a second. */
const MENUS_EVERY_MS = 250;

const query = new URLSearchParams(location.search);
const language: Language = (query.get('lang') ?? navigator.language).startsWith('fr') ? 'fr' : 'en';
const words = wordsFor(data, language);
document.documentElement.lang = language;

const options: Options = {
  motion: query.has('less') || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'less' : 'full',
  light: query.has('light'),
};

const game = session();
const loop = new Loop(game.start, data);
const act = (action: Action) => {
  if (!loop.act(action)) game.acted(loop.state, action);
};

const scene = new KitchenScene(data);
const app = new Application();
await app.init({ width: WIDTH, height: HEIGHT, background: 0xf1e6cf, antialias: true, resolution: Math.max(1, devicePixelRatio), autoDensity: true });
const view = new KitchenView(data, language);
app.stage.addChild(view);

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('index.html has no #app');
document.body.style.cssText = 'margin:0;background:#f1e6cf';
root.style.cssText = 'margin:0 auto;max-width:480px;font:16px Georgia,serif;color:#2b1c18';
app.canvas.style.cssText = 'display:block;width:100%;height:auto;touch-action:manipulation';

const menus = new MenusView(data, words, () => loop.state, act);

// The "less movement" setting: it shows with the kitchen, since nothing moves before.
const less = document.createElement('label');
less.className = 'll-setting';
const box = document.createElement('input');
box.type = 'checkbox';
box.checked = options.motion === 'less';
box.addEventListener('change', () => (options.motion = box.checked ? 'less' : 'full'));
less.append(box, words('setting.less-movement'));
root.append(menus.top, app.canvas, menus.panels, less);

const refresh = () => {
  const m = menus.render();
  // `hidden` alone loses to the inline display rule of the canvas.
  app.canvas.style.display = m.kitchen ? 'block' : 'none';
  less.style.display = m.kitchen ? '' : 'none';
};
refresh();
setInterval(refresh, MENUS_EVERY_MS);

// A slow phone gets the lighter scene by itself: frames slower than the table's limit, over two seconds.
let slow = 0;
app.ticker.add((ticker) => {
  // A frame after the page was hidden is not play: time away goes through the rules' `away` (WO-13).
  const ms = Math.min(ticker.deltaMS, 250);
  slow = ticker.deltaMS > data.scene.pieces.slowFrameMs ? slow + ms : 0;
  if (slow > 2000) options.light = true;
  loop.advance(ms);
  scene.update(loop.state, loop.flow, ms, options);
  view.draw(scene, loop.state, options);
});
