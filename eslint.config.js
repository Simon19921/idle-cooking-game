import { globSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const why = 'The rules package and what it is built on must give the same result every time: pass time and chance in, through the state.';
const refused = (names) => names.map((name) => ({ name, message: why }));

// Each package only uses the ones its package.json names, so that file is the one place that says who may use whom.
const pure = ['num', 'data', 'rules'];
const boundaries = globSync('{packages,apps}/*/package.json', { cwd: import.meta.dirname }).map((file) => {
  const { name, dependencies = {} } = JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
  const short = name.replace('@leftover-lane/', '');
  const allowed = Object.keys(dependencies).map((d) => d.replaceAll('.', '\\.')).join('|') || '(?!)';
  return {
    files: [`${dirname(file).replaceAll('\\', '/')}/src/**/*.{ts,tsx,mts,cts}`],
    ignores: ['**/*.test.{ts,tsx,mts,cts}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{
        // A pure package uses nothing else at all; the others may use outside libraries.
        regex: pure.includes(short) ? `^(?!\\.\\.?/|(${allowed})$)` : `^@leftover-lane/(?!(${allowed.replaceAll('@leftover-lane/', '')})$)`,
        message: `${short} only uses what its package.json names.`,
      }] }],
    },
  };
});

export default defineConfig(
  globalIgnores(['**/build/', '**/dist/', 'docs/', 'balance/']),
  tseslint.configs.recommended,
  {
    // Pure packages: no date, timer, randomness, input or output. Tested in tools/src/purity.test.ts.
    files: pure.map((p) => `packages/${p}/src/**/*.{ts,tsx,mts,cts}`),
    ignores: ['**/*.test.{ts,tsx,mts,cts}'],
    linterOptions: { noInlineConfig: true }, // a comment can't switch these rules off
    rules: {
      'no-restricted-globals': ['error', ...refused([
        'Date', 'Temporal', 'Intl', 'performance', 'crypto',
        'setTimeout', 'setInterval', 'setImmediate', 'requestAnimationFrame', 'requestIdleCallback', 'queueMicrotask',
        'globalThis', 'window', 'self', 'global', 'process', 'document', 'navigator', 'console',
        'fetch', 'XMLHttpRequest', 'WebSocket', 'localStorage', 'sessionStorage', 'indexedDB',
        'eval', 'Function', 'require',
      ])],
      'no-restricted-syntax': ['error',
        // Math itself is only allowed as Math.something, so that random can't be reached by another road.
        { selector: 'MemberExpression[object.name="Math"][property.name="random"]', message: why },
        { selector: 'MemberExpression[object.name="Math"][computed=true]', message: why },
        { selector: 'Identifier[name="Math"]:not(MemberExpression > Identifier.object)', message: why },
        { selector: 'ImportExpression', message: why },
      ],
    },
  },
  boundaries,
);
