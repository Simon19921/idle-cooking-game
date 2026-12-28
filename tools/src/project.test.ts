// What must stay true of this project's own documents and of the shared kit.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { loadPolicy } from 'back-office-kit';
import { expect, test } from 'vitest';
import { root } from './files.ts';

const read = (name: string) => readFileSync(join(root, name), 'utf8');
const files = (pattern: string) => globSync(pattern, { cwd: root, exclude: (n) => /node_modules|^build$/.test(String(n)) });

/** The name GitHub gives to a title, for a link such as page.md#the-title. */
const anchor = (title: string) => title.trim().toLowerCase().replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

test('every link between the documents works', () => {
  const broken: string[] = [];
  const pages = files('{*.md,{docs,knowledge,ops,balance,tools,packages}/**/*.md}');
  expect(pages.length).toBeGreaterThan(40);
  for (const page of pages) {
    for (const [, link = ''] of read(page).replace(/```[\s\S]*?```/g, '').matchAll(/\]\((?!https?:|mailto:)([^)\s]+)\)/g)) {
      const [path = '', part] = link.split('#');
      const target = path === '' ? page : join(dirname(page), path);
      if (!existsSync(join(root, target))) broken.push(`${page}: ${link}`);
      else if (part && !read(target).split('\n').some((l) => /^#+ /.test(l) && anchor(l.replace(/^#+ /, '')) === part)) broken.push(`${page}: ${link}`);
    }
  }
  expect(broken).toEqual([]);
});

test('the shared kit names no business, person or address', () => {
  const business = loadPolicy(root).policy?.business ?? '';
  expect(business).not.toBe('');
  // The name in the account's address on GitHub, without its digits.
  const account = /github\.com\/([a-z]+)/i.exec(read('README.md'))?.[1] ?? '';
  expect(account).not.toBe('');
  const words = [business, account, business.replaceAll('-', ' '), 'cooking', 'kitchen', 'game', '[\\w.]+@[\\w-]+\\.\\w+'];
  const found = files('tools/kit/**/*.{ts,md,json}').flatMap((f) => (read(f).match(new RegExp(words.join('|'), 'gi')) ?? []).map((w) => `${f}: ${w}`));
  expect(found).toEqual([]);
});
