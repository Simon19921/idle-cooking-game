// Builds the drawing and runs it for a while without a screen: catches a shape or a pose that throws.
// What it looks like is checked in a browser (the screen reviewer), not here.
import { data } from '@leftover-lane/data';
import { num } from '@leftover-lane/num';
import { apply, newGame, type State } from '@leftover-lane/rules';
import { buildLine, type Container, Graphics, type GraphicsContext, type Polygon } from 'pixi.js';
import { expect, test } from 'vitest';
import { Loop } from '../loop.ts';
import { cut, KitchenView, readable } from './draw.ts';
import { KitchenScene, type Options } from './model.ts';

/** How many corners of the outlines are no number, as when a path holds the same point twice: a phone draws those as lines across the screen. */
function strayPoints(ctx: GraphicsContext): number {
  let stray = 0;
  for (const i of ctx.instructions) {
    if (i.action !== 'stroke') continue;
    for (const { shape } of i.data.path.shapePath.shapePrimitives) {
      if (shape.type !== 'polygon') continue;
      const corners: number[] = [];
      const { points, closePath } = shape as Polygon;
      buildLine(points, i.data.style, false, closePath, corners, []);
      stray += corners.filter((n) => !Number.isFinite(n)).length;
    }
  }
  return stray;
}
const drawings = (c: Container): Graphics[] => [...(c instanceof Graphics ? [c] : []), ...c.children.flatMap((k) => drawings(k as Container))];

test('no outline of a piece sends a line across the kitchen', () => {
  const shapes = ['loaf', 'slice', 'board', 'pot', 'bowl', 'tray', 'dome', 'missing', 'plate', ...data.scene.dishes.flatMap((d) => [d.prep, d.cook, d.serve, d.leftover])] as const;
  for (const shape of new Set(shapes)) expect(strayPoints(cut(shape, 0xc8642c)), shape).toBe(0);
});

test('every pose, shape and ticket can be drawn, in both languages and both settings', () => {
  let s: State = { ...newGame(data, 1), coins: num(1e30) };
  for (const id of ['toast', 'soup', 'roast']) s = apply(s, { type: 'buy station', id, amount: 10 }, data).state;
  s = { ...s, steps: { prep: 3, cook: 0, serve: 3 } };
  for (const language of ['en', 'fr'] as const) {
    for (const motion of ['full', 'less'] as const) {
      const options: Options = { motion, light: false };
      const scene = new KitchenScene(data);
      const view = new KitchenView(data, language);
      const loop = new Loop(s, data, [(st, f, ms) => {
        scene.update(st, f, ms, options);
        view.draw(scene, st, options);
      }]);
      const poses = new Set<string>();
      for (let i = 0; i < 60 * 90; i++) {
        loop.advance(1000 / 60);
        for (const c of scene.cooks) poses.add(c.pose);
        if (i === 30) loop.act({ type: 'buy station', id: 'toast', amount: 'milestone' });
      }
      // Each kind of pose a cook can take is reached by at least the line itself.
      expect(poses.has('work')).toBe(true);
      // Every cook pose of the table can be drawn.
      for (const c of scene.cooks) for (const pose of ['work', 'wait', 'idle', ...data.scene.helping.map((h) => h.id), ...data.scene.reacting.map((r) => r.id), ...data.scene.moments.list.map((m) => m.id)]) {
        c.pose = pose;
        view.draw(scene, loop.state, options);
      }
      expect(drawings(view).reduce((n, g) => n + strayPoints(g.context), 0)).toBe(0);
      view.destroy({ children: true });
    }
  }
});

test('the words on every coloured ticket read well: a contrast of 4 or more', () => {
  const light = (c: number) => [16, 8, 0].map((s) => ((c >> s) & 255) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i]!, 0);
  for (const d of data.scene.dishes) {
    const on = light(Number.parseInt(d.colour.slice(1), 16));
    const word = light(readable(Number.parseInt(d.colour.slice(1), 16)));
    expect((Math.max(on, word) + 0.05) / (Math.min(on, word) + 0.05), d.id).toBeGreaterThanOrEqual(4);
  }
});
