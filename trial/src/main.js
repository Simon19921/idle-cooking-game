import { createScene } from './scene.js';
import { summarize, thirds, isSoftware, median, verdictFrames, verdictStart } from './stats.js';
import { native, isApp } from './native.js';
import { showTestAd } from './ad.js';

const quick = new URLSearchParams(location.search).has('quick'); // short run, for the automatic check
const SECONDS = quick ? { warm: 0.5, sixty: 2, many: 1, list: 1, finger: 1 } : { warm: 3, sixty: 30, many: 10, list: 10, finger: 10 };
const KEY = 'trial-1';
const el = (id) => document.getElementById(id);
const panel = el('panel');
const list = el('list');
const hud = el('hud');

const state = { starts: [], runs: null, ad: null, ...read() };
let info = null;
let scene = null;

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}
const frame = () => new Promise(requestAnimationFrame);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const WORD = { pass: 'PASS', fail: 'TOO SLOW', again: 'DO IT AGAIN' };

/** Runs `step(time)` on every frame for some seconds and measures the time between frames. */
async function measure(seconds, step, wantNative = true) {
  let interrupted = document.hidden;
  const onHide = () => { interrupted = true; };
  document.addEventListener('visibilitychange', onHide);
  if (wantNative) await native.startFrames();
  const deltas = [];
  let last = await frame();
  const end = last + seconds * 1000;
  while (last < end && !interrupted) {
    step(last);
    const now = await frame();
    deltas.push(now - last);
    last = now;
  }
  const drawn = wantNative ? await native.stopFrames() : null;
  document.removeEventListener('visibilitychange', onHide);
  const summary = summarize(deltas);
  // Fewer than 5 a second means Android's counter did not see the page at all: then it says nothing.
  const drawnFps = drawn && drawn.seconds > 0 && drawn.frames / drawn.seconds >= 5 ? drawn.frames / drawn.seconds : null;
  return { summary, thirds: thirds(deltas), drawnFps, drawnSlowPct: drawn?.slowPct ?? null, interrupted, verdict: verdictFrames({ summary, drawnFps, interrupted }) };
}

function buildList() {
  if (list.childElementCount) return;
  const names = ['Tomato soup', 'Garlic toast', 'Sunday roast', 'Fried rice', 'Bread pudding', 'Bean stew', 'Apple crumble'];
  const f = document.createDocumentFragment();
  for (let i = 0; i < 1000; i++) {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<i style="background:hsl(${(i * 47) % 360} 55% 55%)"></i><div><b>${names[i % names.length]} ${i + 1}</b><span>Level ${(i * 7) % 90} · ready in ${i % 50} s</span><em style="--p:${(i * 13) % 100}%"></em></div>`;
    f.append(row);
  }
  list.append(f);
}

async function runAll() {
  try {
    await runSteps();
  } catch (e) {
    // Whatever goes wrong, the person must get the page back, with the reason on it.
    state.runs = null;
    state.error = String(e?.message || e).slice(0, 120);
    save();
  }
  hud.hidden = true;
  list.hidden = true;
  panel.hidden = false;
  render();
  panel.scrollTop = 0;
}

async function runSteps() {
  state.error = null;
  panel.hidden = true;
  hud.hidden = false;
  const before = await native.info();
  const last = state.runs?.sixty;
  const r = { when: new Date().toLocaleString(), previousFps: last?.interrupted ? null : last?.summary?.fps ?? null };
  hud.textContent = 'Hands off the phone, please. About 1 minute.';
  scene.setCount(60);
  await measure(SECONDS.warm, scene.draw, false);
  r.sixty = await measure(SECONDS.sixty, scene.draw);
  if (!r.sixty.interrupted) {
    scene.setCount(300);
    await measure(SECONDS.warm / 3, scene.draw, false);
    r.many = await measure(SECONDS.many, scene.draw);
  }
  scene.setCount(60);
  if (r.many && !r.many.interrupted) {
    buildList();
    list.hidden = false;
    list.scrollTop = 0;
    await measure(SECONDS.warm / 3, () => {}, false);
    r.list = await measure(SECONDS.list, () => { list.scrollTop += 22; });
    hud.textContent = 'Now scroll the list fast with your finger, up and down, until this closes.';
    list.scrollTop = 0;
    r.finger = await measure(SECONDS.finger, () => {});
    list.hidden = true;
  }
  const after = await native.info();
  r.thermal = [before?.thermal ?? null, after?.thermal ?? null];
  r.batterySaver = Boolean(before?.batterySaver || after?.batterySaver);
  r.charging = Boolean(before?.charging || after?.charging);
  info = after;
  state.runs = r;
  save();
}

const n = (v, d = 0) => (v == null ? '–' : v.toFixed(d));
const word = (v) => `<b class="${v}">${WORD[v]}</b>`;

function frameRows(title, m) {
  if (!m) return '';
  if (!m.summary || m.interrupted) return `<h2>${title}: ${word('again')}</h2>`;
  const s = m.summary;
  return `<h2>${title}: ${word(m.verdict)}</h2><dl>
    <dt>Images a second (page / Android)</dt><dd>${n(s.fps, 1)} / ${n(m.drawnFps, 1)}</dd>
    <dt>Slowest moments</dt><dd>${n(s.low1, 1)}</dd>
    <dt>Late images / freezes</dt><dd>${n(s.slowPct, 1)}% / ${s.frozen}</dd>
    <dt>Start, middle, end</dt><dd>${m.thirds.map((x) => n(x)).join(' · ')}</dd></dl>`;
}

function render() {
  const r = state.runs;
  const starts = state.starts;
  const warnings = [];
  if (state.error) warnings.push(`The test stopped: ${state.error}`);
  if (scene && isSoftware(scene.gpu)) warnings.push('This phone draws without its graphics chip.');
  if (r?.batterySaver) warnings.push('Battery saver was on: turn it off and run again.');
  if (r?.charging) warnings.push('The phone was charging: unplug it and run again.');
  if (r?.thermal?.[1] >= 3) warnings.push('The phone was hot: let it cool down and run again.');
  if (!isApp) warnings.push('This is the browser version: the numbers do not count.');
  panel.innerHTML = `
    <h1>Leftover Lane speed trial</h1>
    ${warnings.map((w) => `<div class="card warn">${esc(w)}</div>`).join('')}
    <div class="card"><h2>1. Start: ${word(verdictStart(starts))}</h2>
      <p>${starts.length ? starts.map((x) => `${n(x / 1000, 2)} s`).join(' · ') : 'No full start measured yet.'}${starts.length ? ` (middle: ${n(median(starts) / 1000, 2)} s)` : ''}</p>
      ${starts.length < 3 ? `<p class="small">Close the app fully (swipe it away) and open it again: ${3 - starts.length} more.</p>` : ''}</div>
    <button id="run">2. Run the speed test (1 minute)</button>
    ${r ? `<div class="card">${frameRows('60 pictures', r.sixty)}
      ${r.previousFps != null ? `<p class="small">The run before: ${n(r.previousFps, 1)} a second</p>` : ''}${frameRows('List, moving by itself', r.list)}
      ${r.finger?.drawnFps != null ? `<p class="small">List, by finger: ${n(r.finger.drawnSlowPct, 1)}% late images</p>` : ''}
      ${r.many?.summary ? `<p class="small">Extra, 300 pictures: ${n(r.many.summary.fps, 1)} / ${n(r.many.drawnFps, 1)} a second (no pass needed)</p>` : ''}</div>` : ''}
    <button id="ad" class="second">3. Watch the test ad</button>
    <div class="card"><h2>Ad: ${state.ad === 'reward' ? word('pass') : esc(state.ad || 'not tried yet')}</h2></div>
    <div class="card small"><dl>
      <dt>Phone</dt><dd>${esc(info?.model ?? 'browser')}</dd>
      <dt>Android / WebView</dt><dd>${esc(info ? `${info.android} / ${info.webview}` : '–')}</dd>
      <dt>Graphics</dt><dd>${esc(scene?.gpu ?? '–')}</dd>
      <dt>Screen</dt><dd>${esc(info ? `${n(info.refreshRate)} Hz` : '–')}, ${innerWidth}×${innerHeight} @${n(devicePixelRatio, 2)}</dd>
      <dt>Memory total / page size</dt><dd>${esc(info ? `${n(info.ramMb / 1024, 1)} GB / ${info.pageSizeKb} KB` : '–')}</dd>
      <dt>Heat before / after</dt><dd>${r ? r.thermal.map((x) => x ?? '–').join(' / ') : '–'}</dd>
      <dt>Test done</dt><dd>${esc(r?.when ?? '–')}</dd></dl></div>
    <p class="small">Send screenshots of this whole page.</p>`;
  el('run').onclick = runAll;
  el('ad').onclick = async (e) => {
    e.target.disabled = true;
    e.target.textContent = 'Loading the ad…';
    state.ad = await showTestAd();
    save();
    render();
  };
}

async function boot() {
  try {
    scene = await createScene(el('stage'));
  } catch (e) {
    panel.innerHTML = `<h1>The pictures could not start</h1><p>${esc(e?.message || e)}</p>`;
    return;
  }
  scene.draw(performance.now());
  scene.finish(); // wait until the graphics chip is done, so the first picture really exists
  await frame();
  await frame();
  info = await native.info();
  if (info?.coldStart) {
    state.starts = [...state.starts, info.sinceProcessStartMs].slice(-5);
    save();
  }
  render();
}
boot();
