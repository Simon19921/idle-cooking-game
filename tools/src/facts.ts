// npm run facts [-- 2027-04-01]: lists the facts past their re-check date, today or on the date given.
import { loadFacts, staleFacts } from 'back-office-kit';
import { finish, root } from './files.ts';

const { facts, problems } = loadFacts(root);
const day = process.argv[2] ?? new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) problems.push(`"${day}" is not a date like 2027-04-01`);
const stale = staleFacts(facts, day);
for (const f of stale) console.log(`${f.recheck_by}  ${f.id}  ${f.fact}  (${f.file}:${f.line})`);
finish('facts', problems, `${facts.length} facts, ${stale.length} to read again on ${day}`);
