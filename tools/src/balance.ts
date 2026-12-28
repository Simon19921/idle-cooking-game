// Checks the shape of balance/stations.json. It moves to the data package, with a schema for each table, in WO-05.
type Row = Record<string, unknown>;
const isRow = (v: unknown): v is Row => typeof v === 'object' && v !== null && !Array.isArray(v);

export function balanceProblems(data: unknown): string[] {
  if (!isRow(data)) return ['the file is not an object'];
  const problems: string[] = [];
  const above = (row: Row, key: string, min: number, where: string) => {
    const v = row[key];
    if (typeof v !== 'number' || !Number.isFinite(v) || v <= min) problems.push(`${where}.${key} must be a number above ${min}, not ${JSON.stringify(v)}`);
  };

  const stations = Array.isArray(data.stations) ? data.stations : [];
  if (stations.length === 0) problems.push('stations must be a list with at least one station');
  const ids = new Set<unknown>();
  stations.forEach((s: unknown, i) => {
    if (!isRow(s)) return void problems.push(`stations[${i}] is not an object`);
    if (typeof s.id !== 'string' || s.id === '') problems.push(`stations[${i}].id must be a name`);
    if (ids.has(s.id)) problems.push(`stations[${i}].id "${String(s.id)}" is used twice`);
    ids.add(s.id);
    above(s, 'cost', 0, `stations[${i}]`);
    above(s, 'growth', 1, `stations[${i}]`);
    above(s, 'income', 0, `stations[${i}]`);
  });

  const m: unknown[] = Array.isArray(data.milestones) ? data.milestones : [];
  if (m.length === 0) problems.push('milestones must be a list with at least one level');
  m.forEach((v, i) => {
    const before = i === 0 ? 0 : m[i - 1];
    if (!Number.isInteger(v) || typeof v !== 'number' || (typeof before === 'number' && v <= before)) problems.push(`milestones[${i}] must be a whole number above the one before`);
  });

  above(data, 'milestoneMultiplier', 1, 'file');
  above(data, 'offlineCapHours', 0, 'file');
  for (const [group, keys] of [['wasteMeter', ['passive', 'engaged', 'max']], ['stars', ['scale', 'lifetimeAtScale', 'bonusPerStar']]] as const) {
    const g = data[group];
    if (!isRow(g)) problems.push(`${group} is missing`);
    else for (const k of keys) above(g, k, 0, group);
  }
  const tour = data.tour;
  if (!isRow(tour)) problems.push('tour is missing');
  else {
    for (const k of ['places', 'dishes', 'lapsToTest']) if (!Number.isInteger(tour[k]) || (tour[k] as number) < 1) problems.push(`tour.${k} must be a whole number of 1 or more`);
    above(tour, 'costPerPlace', 1, 'tour');
    above(tour, 'secondPlaceCost', 0, 'tour');
    if (typeof tour.dishes === 'number' && tour.dishes > stations.length) problems.push(`tour.dishes must not be above the ${stations.length} stations`);
  }
  // The design: the meter never goes under x1 and stops at its maximum.
  const w = data.wasteMeter;
  if (isRow(w)) {
    const steps = [1, w.passive, w.engaged, w.max];
    if (steps.every((v) => typeof v === 'number') && steps.some((v, i) => i > 0 && v < (steps[i - 1] ?? v))) problems.push('wasteMeter must go up: 1, passive, engaged, max');
  }
  return problems;
}
