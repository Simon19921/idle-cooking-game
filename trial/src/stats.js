// Pure measuring rules, no screen: tested with `npm test`.
export const PASS = { fps: 50, startMs: 3000 };

/** Summary of the times between frames, in milliseconds. */
export function summarize(deltas) {
  if (deltas.length < 10) return null;
  const total = deltas.reduce((a, b) => a + b, 0);
  const sorted = [...deltas].sort((a, b) => b - a);
  const worst = sorted.slice(0, Math.max(1, Math.ceil(sorted.length / 100)));
  const share = (limit) => (100 * deltas.filter((d) => d > limit).length) / deltas.length;
  return {
    seconds: total / 1000,
    fps: (1000 * deltas.length) / total,
    low1: (1000 * worst.length) / worst.reduce((a, b) => a + b, 0),
    slowPct: share(34),
    frozen: deltas.filter((d) => d > 200).length,
  };
}

/** Images a second in each third of the run, to see a phone that slows when warm. */
export function thirds(deltas) {
  const total = deltas.reduce((a, b) => a + b, 0);
  const parts = [[], [], []];
  let t = 0;
  for (const d of deltas) {
    parts[Math.min(2, Math.floor((3 * t) / total))].push(d);
    t += d;
  }
  return parts.map((p) => (1000 * p.length) / p.reduce((a, b) => a + b, 0));
}

export function isSoftware(renderer) {
  return /no webgl|swiftshader|llvmpipe|software|softpipe/i.test(renderer || '');
}

export function median(values) {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null;
}

/** 'pass', 'fail' or 'again' (the measure can't be trusted). `drawn` is Android's own count, when there is one. */
export function verdictFrames({ summary, drawnFps, interrupted }) {
  if (interrupted || !summary) return 'again';
  const fps = drawnFps == null ? summary.fps : Math.min(summary.fps, drawnFps);
  return fps >= PASS.fps ? 'pass' : 'fail';
}

export function verdictStart(starts) {
  if (starts.length < 3) return 'again';
  return median(starts) < PASS.startMs ? 'pass' : 'fail';
}
