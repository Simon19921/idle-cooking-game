// The living kitchen on its own (WO-21): the scene, with a few buttons to make it grow.
// The menus and the first ten minutes replace these buttons in WO-13.
import { data, type Language } from '@leftover-lane/data';
import { num } from '@leftover-lane/num';
import { type Action, newGame } from '@leftover-lane/rules';
import { Application } from 'pixi.js';
import { Loop } from './loop.ts';
import { KitchenView } from './scene/draw.ts';
import { HEIGHT, WIDTH } from './scene/layout.ts';
import { KitchenScene, type Options } from './scene/model.ts';

const query = new URLSearchParams(location.search);
const language: Language = (query.get('lang') ?? navigator.language).startsWith('fr') ? 'fr' : 'en';
const words = (key: string) => data.strings[key]?.[language] ?? key;
document.documentElement.lang = language;

const options: Options = {
  motion: query.has('less') || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'less' : 'full',
  light: query.has('light'),
};

// Enough coins to try everything, with the first three dishes open.
let start = { ...newGame(data, 1), coins: num(1e9) };
const loop = new Loop(start, data);
for (const id of ['toast', 'soup', 'roast']) loop.act({ type: 'buy station', id, amount: 10 });
start = loop.state;

const scene = new KitchenScene(data);
const app = new Application();
await app.init({ width: WIDTH, height: HEIGHT, background: 0xf1e6cf, antialias: true, resolution: Math.max(1, devicePixelRatio), autoDensity: true });
const view = new KitchenView(data, language);
app.stage.addChild(view);

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('index.html has no #app');
root.style.cssText = 'margin:0 auto;max-width:480px;font:16px Georgia,serif;color:#2b1c18';
app.canvas.style.cssText = 'display:block;width:100%;height:auto;touch-action:manipulation';
root.append(app.canvas);

// Buttons: a dish or a step, ten levels or one at a time.
const bar = document.createElement('div');
bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;padding:12px';
const button = (text: string, action: Action) => {
  const b = document.createElement('button');
  b.textContent = text;
  b.style.cssText = 'flex:1 1 30%;min-height:48px;font:bold 16px Georgia,serif;border:2px solid #2b1c18;border-radius:6px;background:#fbf1dc;color:#2b1c18';
  b.addEventListener('click', () => loop.act(action));
  bar.append(b);
};
for (const d of data.scene.dishes) button(`+ ${words(`station.${d.id}`)}`, { type: 'buy station', id: d.id, amount: 'milestone' });
for (const s of data.steps) button(`+ ${words(`step.${s.id}`)}`, { type: 'buy step', id: s.id });
const less = document.createElement('label');
less.style.cssText = 'flex:1 1 100%;display:flex;align-items:center;gap:10px;min-height:48px';
const box = document.createElement('input');
box.type = 'checkbox';
box.checked = options.motion === 'less';
box.style.cssText = 'width:24px;height:24px';
box.addEventListener('change', () => (options.motion = box.checked ? 'less' : 'full'));
less.append(box, words('setting.less-movement'));
bar.append(less);
root.append(bar);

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
