import { loadFacts } from 'back-office-kit';
import { finish, root } from './files.ts';

const { facts, problems } = loadFacts(root);
if (facts.length === 0) problems.push('knowledge/ has no fact');
finish('knowledge', problems, `${facts.length} facts, each with its status, source and dates`);
