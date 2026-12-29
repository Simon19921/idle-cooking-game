// The save guard: a format that a player ever had is listed, keeps its samples exactly as they were, and they still open.
import { createHash } from 'node:crypto';
import { decode } from '@leftover-lane/save';

/** What released-formats.json keeps of a sample: its SHA-256, so that no one can swap it for another game. */
export const fingerprint = (text: string) => createHash('sha256').update(text.trim()).digest('hex');

type Released = Record<string, Record<string, string>>;
const isTable = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isReleased = (v: unknown): v is Released =>
  isTable(v) && Object.values(v).every((own) => isTable(own) && Object.values(own).every((p) => typeof p === 'string' && /^[0-9a-f]{64}$/.test(p)));

/**
 * `released` is released-formats.json: for each format players had, its samples and their fingerprints, such as
 * {"1": {"v1-first-day.json": "…"}}. `writes` is the format the game saves today. In a build for testers it must be listed.
 */
export function saveProblems(released: unknown, samples: Record<string, string>, writes: number, forTesters = false): string[] {
  if (!isReleased(released)) return ['released-formats.json must give, for each released format, its samples and their SHA-256, such as {"1": {"v1-first-day.json": "…"}}'];
  const problems: string[] = [];
  const versions = Object.keys(released);
  versions.forEach((v, i) => {
    if (v !== String(i + 1)) problems.push(`released-formats.json must count 1, 2, 3 without a gap: found ${JSON.stringify(v)} in place ${i + 1}`);
    const own = Object.entries(released[v] ?? {});
    if (own.length === 0) problems.push(`the released format ${v} has no sample save`);
    for (const [name, print] of own) {
      const text = samples[name];
      if (!name.startsWith(`v${v}-`)) problems.push(`released-formats.json lists the sample "${name}" under format ${v}`);
      if (text === undefined) problems.push(`the released sample "${name}" is gone`);
      else if (fingerprint(text) !== print) problems.push(`the released sample "${name}" was changed: put it back as it was`);
    }
  });
  for (const [s, text] of Object.entries(samples)) {
    const version = /^v(\d+)-.+\.json$/.exec(s)?.[1];
    if (version === undefined) problems.push(`the sample "${s}" is not named like v1-first-day.json`);
    else if (Object.hasOwn(released, version) ? !Object.hasOwn(released[version] ?? {}, s) : Number(version) !== writes)
      problems.push(`the sample "${s}" is of a format that released-formats.json doesn't list with it`);
    const read = decode(text);
    if (read.kind === 'broken') problems.push(`the sample "${s}" no longer opens: ${read.why}`);
    if (read.kind === 'newer') problems.push(`the sample "${s}" is of format ${read.format}, and the game only reads up to ${writes}`);
    if (version !== undefined && !new RegExp(`^{"format":${version},`).test(text)) problems.push(`the sample "${s}" is not of the format in its name`);
  }
  if (!Object.keys(samples).some((s) => s.startsWith(`v${writes}-`))) problems.push(`the format ${writes}, written today, has no sample save`);
  if (versions.some((v) => Number(v) > writes)) problems.push(`released-formats.json lists a format above ${writes}, the one written today`);
  if (forTesters && !Object.hasOwn(released, String(writes))) problems.push(`a build for testers writes format ${writes}, which released-formats.json doesn't list yet`);
  return problems;
}
