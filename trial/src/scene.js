import { Application, Sprite, Texture, Container } from 'pixi.js';

const COLOURS = ['#c8452b', '#e0a13a', '#6f8f3c', '#3f7f86', '#8a4f7d', '#d9743f'];

/** Paper cut-outs with soft edges and shadow, 256 px, like the ones the real kitchen would use. */
function cutout(i) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.shadowColor = '#0007';
  g.shadowBlur = 18;
  g.shadowOffsetY = 10;
  g.fillStyle = COLOURS[i % COLOURS.length];
  g.beginPath();
  const n = 5 + (i % 5);
  for (let k = 0; k < n * 2; k++) {
    const r = k % 2 ? 62 + (i % 3) * 12 : 98;
    const a = (Math.PI * k) / n;
    g.lineTo(128 + r * Math.cos(a), 122 + r * Math.sin(a));
  }
  g.closePath();
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = '#fff8';
  g.lineWidth = 6;
  g.stroke();
  return Texture.from(c);
}

/** One see-through layer the size of the screen, for the depth of the paper theatre. */
function layer(w, h, i) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = ['#e9d3a6', '#cfa970aa', '#8f6a45aa', '#5b3f2b99'][i];
  g.fillRect(0, i * 210, 512, 1024);
  g.fillStyle = '#ffffff22';
  for (let x = 0; x < 512; x += 32) g.fillRect(x, i * 210, 14, 1024);
  const s = new Sprite(Texture.from(c));
  s.width = w * 1.1;
  s.height = h;
  s.x = -w * 0.05;
  return s;
}

export async function createScene(host) {
  const app = new Application();
  await app.init({
    resizeTo: window,
    preference: 'webgl',
    antialias: false,
    autoStart: false,
    // Sharp as the real game would be, without drawing 3 or 4 times the pixels for nothing.
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
    background: '#f6ecd9',
  });
  host.append(app.canvas);
  const { width: w, height: h } = app.screen;
  const back = new Container();
  const actors = new Container();
  const layers = [0, 1, 2, 3].map((i) => back.addChild(layer(w, h, i)));
  app.stage.addChild(back, actors);
  const textures = Array.from({ length: 24 }, (_, i) => cutout(i));
  let movers = [];

  function setCount(n) {
    for (const m of movers) m.s.destroy();
    movers = Array.from({ length: n }, (_, i) => {
      const s = new Sprite(textures[i % textures.length]);
      s.anchor.set(0.5);
      actors.addChild(s);
      return { s, x: ((i * 0.7549) % 1) * w, y: ((i * 0.5698) % 1) * h, k: i };
    });
  }

  function draw(t) {
    layers.forEach((l, i) => { l.x = -w * 0.05 + Math.sin(t / 1500) * i * 4; });
    for (const { s, x, y, k } of movers) {
      s.x = x + Math.sin(t / 700 + k) * 60;
      s.y = y + Math.cos(t / 900 + k * 2) * 60;
      s.rotation = Math.sin(t / 800 + k) * 0.6;
      s.scale.set(0.36 + 0.06 * Math.sin(t / 400 + k));
    }
    app.render();
  }

  const gl = app.renderer.gl;
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const gpu = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : 'no WebGL';
  setCount(60);
  return { setCount, draw, gpu, canvas: app.canvas, finish: () => gl?.finish() };
}
