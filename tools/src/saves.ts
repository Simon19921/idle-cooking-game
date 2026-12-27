// The save guard. Today it checks that every released format has a sample; opening each one comes with WO-07.
export function saveProblems(released: unknown, samples: string[]): string[] {
  if (!Array.isArray(released)) return ['released-formats.json must be a list of numbers, such as [1, 2]'];
  const problems: string[] = [];
  released.forEach((v, i) => {
    if (v !== i + 1) problems.push(`released-formats.json must count 1, 2, 3 without a gap: found ${JSON.stringify(v)} in place ${i + 1}`);
    if (!samples.some((s) => s.startsWith(`v${String(v)}-`))) problems.push(`the released format ${String(v)} has no sample save`);
  });
  for (const s of samples) {
    const version = /^v(\d+)-.+\.json$/.exec(s)?.[1];
    if (version === undefined) problems.push(`the sample "${s}" is not named like v1-first-day.json`);
    else if (!released.includes(Number(version))) problems.push(`the sample "${s}" is of a format that released-formats.json doesn't list`);
  }
  return problems;
}
