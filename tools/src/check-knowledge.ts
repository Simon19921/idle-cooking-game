import { finish } from './files.ts';
import { loadFacts } from './knowledge.ts';

const { facts, problems } = loadFacts();
finish('knowledge', problems, `${facts.length} facts, each with its status, source and dates`);
