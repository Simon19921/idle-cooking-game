// Plays the balance draft with a simple player who always buys the purchase that pays back fastest.
// The first draft, kept for the design's pace table. Since WO-08 the checks use packages/bot, which plays the real rules.
// Run: node balance/sim.mjs
import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('../packages/data/src/tables/stations.json', import.meta.url)));
const H = 3600;

const PLAYERS = {
  // sessions: [hour of day, minutes]. boost: average multiplier from optional rewarded ads while playing.
  light:  { sessions: [[8, 3], [18, 6]], waste: d.wasteMeter.passive, boost: 1, firstDay: 10 },
  normal: { sessions: [[8, 4], [12, 5], [17, 5], [21, 8]], waste: d.wasteMeter.engaged, boost: 1, firstDay: 20 },
  keen:   { sessions: [[7, 5], [10, 5], [12, 8], [15, 5], [18, 10], [21, 15]], waste: d.wasteMeter.engaged, boost: 1.5, firstDay: 40 },
};

// A place of the tour: its dishes, and how much dearer (cost) and richer (income) it is than the first one.
const FIRST = { dishes: d.stations, cost: 1, income: 1 };
const mult = (n) => d.milestoneMultiplier ** d.milestones.filter((m) => n >= m).length;

function run(player, stars, days, place = FIRST) {
  const dishes = place.dishes.map((st) => ({ ...st, cost: st.cost * place.cost, income: st.income * place.income }));
  const income = (n) => dishes.reduce((s, st, i) => s + st.income * n[i] * mult(n[i]), 0);
  const n = dishes.map(() => 0);
  // stars come from lifetime earnings, so a new kitchen starts from what was already earned
  const s = { t: 0, cash: 6 * place.cost, life: (stars / d.stars.scale) ** 2 * d.stars.lifetimeAtScale, log: {}, gaps: [], last: 0 };
  const global = (1 + d.stars.bonusPerStar * stars) * player.waste;
  const mark = (k) => { s.log[k] ??= s.t; };
  const starsNow = () => Math.floor(d.stars.scale * Math.sqrt(s.life / d.stars.lifetimeAtScale));

  const best = () => {
    let b = null;
    dishes.forEach((st, i) => {
      if (i > 0 && n[i - 1] < 5) return; // the next station shows after 5 levels of the one before
      const next = d.milestones.find((m) => m > n[i]);
      for (const target of [n[i] + 1, next]) {
        if (!target) continue;
        const k = target - n[i];
        const cost = st.cost * st.growth ** n[i] * (st.growth ** k - 1) / (st.growth - 1);
        const gain = st.income * (target * mult(target) - n[i] * mult(n[i]));
        const step = st.cost * st.growth ** n[i];
        if (!b || cost / gain < b.score) b = { i, step, score: cost / gain };
      }
    });
    return b;
  };

  const play = (seconds) => {
    const end = s.t + seconds;
    while (s.t < end) {
      const rate = Math.max(income(n) * global * player.boost, 0.5 * place.income * global); // making the first dish by hand
      const b = best();
      const wait = Math.max(0, (b.step - s.cash) / rate);
      const dt = Math.min(wait, end - s.t);
      s.t += dt; s.cash += rate * dt; s.life += rate * dt;
      if (s.t >= end) break;
      s.cash -= b.step; n[b.i]++;
      s.gaps.push([s.t, s.t - s.last]); s.last = s.t;
      if (n[b.i] === 1) mark(dishes[b.i].id);
      if (starsNow() >= stars + 25) mark('clean-out ready (+25 stars)');
      if (starsNow() >= stars * 2 + 50) { mark('clean-out worth double'); s.leaveWith ??= starsNow(); }
      s.t += 0.4; // time to tap
    }
  };
  const away = (seconds) => {
    const e = income(n) * global * Math.min(seconds, d.offlineCapHours * H);
    s.cash += e; s.life += e; s.t += seconds; s.last = s.t;
  };

  play(player.firstDay * 60);
  const start = 18 * H; // installed at 18:00
  let clock = start + s.t;
  for (let day = 0; day < days; day++) {
    for (const [h, m] of player.sessions) {
      const at = (day + 1) * 24 * H + h * H;
      if (at <= clock) continue;
      away(at - clock); play(m * 60); clock = at + m * 60;
    }
  }
  return { ...s, n, stars: starsNow() };
}

const fmt = (t) => t < 90 ? `${t.toFixed(0)} s` : t < 5400 ? `${(t / 60).toFixed(0)} min` : t < 48 * H ? `${(t / H).toFixed(1)} h` : `${(t / 24 / H).toFixed(1)} days`;
for (const [name, p] of Object.entries(PLAYERS)) {
  console.log(`\n== ${name}, first kitchen (30 days, never cleans out)`);
  const r = run(p, 0, 30);
  for (const [k, t] of Object.entries(r.log)) console.log(`  ${k.padEnd(30)} ${fmt(t)}`);
  const med = (a, b) => { const g = r.gaps.filter(([t]) => t >= a && t < b).map(([, x]) => x).sort((x, y) => x - y); return g.length ? `${fmt(g[g.length >> 1])} median, ${fmt(g.at(-1))} longest (${g.length} buys)` : 'none'; };
  console.log(`  gap between buys, 0-5 min      ${med(0, 300)}`);
  console.log(`  gap between buys, 5-20 min     ${med(300, 1200)}`);
  console.log(`  levels after 30 days           ${r.n.join(' ')}; stars waiting ${r.stars}`);
  // Then clean out each time the stars have doubled (plus 50).
  let stars = 0, total = 0; const steps = [];
  for (let i = 0; i < 6; i++) {
    const t = run(p, stars, 60).log['clean-out worth double'];
    if (!t) { steps.push(`${stars} stars: more than 60 days`); break; }
    total += t; steps.push(`${stars} stars: ${fmt(t)}`); stars = stars * 2 + 50;
  }
  console.log(`  length of each kitchen         ${steps.join(' | ')} | total ${fmt(total)}`);
}

// The tour: each place is left when its stars would double (plus 50), and the next one is dearer and richer.
const T = d.tour;
const placeAt = (i) => ({ dishes: d.stations.slice(0, T.dishes), cost: i === 0 ? 1 : T.secondPlaceCost * T.costPerPlace ** i, income: Math.sqrt(T.costPerPlace) ** i });
console.log(`\n== the tour, ${T.places} places a lap, ${T.lapsToTest} laps`);
for (const [name, p] of Object.entries(PLAYERS)) {
  let stars = 0;
  const times = [];
  for (let i = 0; i < T.places * T.lapsToTest; i++) {
    // Leaves with the stars really held, more than the target after a night away: a drift would show here.
    const r = run(p, stars, 60, placeAt(i));
    const t = r.log['clean-out worth double'];
    if (!t) { console.log(`  ${name}: place ${i + 1} takes more than 60 days`); break; }
    times.push(t); stars = r.leaveWith;
  }
  const lap = (l) => times.slice(l * T.places, (l + 1) * T.places).reduce((a, b) => a + b, 0);
  console.log(`  ${name.padEnd(7)} first places ${times.slice(0, 6).map(fmt).join(', ')} | lap 1: ${fmt(lap(0))}, lap 2: ${fmt(lap(1))}, lap ${T.lapsToTest}: ${fmt(lap(T.lapsToTest - 1))} | longest later place ${fmt(Math.max(...times.slice(1)))}`);
}
