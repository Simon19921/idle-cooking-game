// The save guard: a format that a player ever had is listed, has a sample, and still opens.
import { decode } from '@leftover-lane/save';

/** `writes` is the format the game saves today. In a build for testers it must be listed as released. */
export function saveProblems(released: unknown, samples: Record<string, string>, writes: number, forTesters = false): string[] {
  if (!Array.isArray(released)) return ['released-formats.json must be a list of numbers, such as [1, 2]'];
  const problems: string[] = [];
  const names = Object.keys(samples);
  released.forEach((v, i) => {
    if (v !== i + 1) problems.push(`released-formats.json must count 1, 2, 3 without a gap: found ${JSON.stringify(v)} in place ${i + 1}`);
    if (!names.some((s) => s.startsWith(`v${String(v)}-`))) problems.push(`the released format ${String(v)} has no sample save`);
  });
  for (const [s, text] of Object.entries(samples)) {
    const version = /^v(\d+)-.+\.json$/.exec(s)?.[1];
    if (version === undefined) problems.push(`the sample "${s}" is not named like v1-first-day.json`);
    else if (!released.includes(Number(version)) && Number(version) !== writes) problems.push(`the sample "${s}" is of a format that released-formats.json doesn't list`);
    const read = decode(text);
    if (read.kind === 'broken') problems.push(`the sample "${s}" no longer opens: ${read.why}`);
    if (read.kind === 'newer') problems.push(`the sample "${s}" is of format ${read.format}, and the game only reads up to ${writes}`);
    if (version !== undefined && !new RegExp(`^{"format":${version},`).test(text)) problems.push(`the sample "${s}" is not of the format in its name`);
  }
  if (!names.some((s) => s.startsWith(`v${writes}-`))) problems.push(`the format ${writes}, written today, has no sample save`);
  if (released.some((v) => typeof v === 'number' && v > writes)) problems.push(`released-formats.json lists a format above ${writes}, the one written today`);
  if (forTesters && !released.includes(writes)) problems.push(`a build for testers writes format ${writes}, which released-formats.json doesn't list yet`);
  return problems;
}
