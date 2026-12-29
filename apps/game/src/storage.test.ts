// The Web Storage adapter passes the contract that any Storage must pass, and answers a full or refused storage without throwing.
import { storageContract } from '@leftover-lane/services/contracts';
import { expect, test } from 'vitest';
import { PREFIX, type Shelf, webStorage } from './storage.ts';

/** localStorage in memory: `room` is how many characters it holds in all, keys and texts together, as browsers count. */
class MemoryShelf implements Shelf {
  readonly items = new Map<string, string>();
  room = Number.POSITIVE_INFINITY;
  refuse = false;
  get length() {
    return this.items.size;
  }
  key(i: number) {
    return [...this.items.keys()][i] ?? null;
  }
  getItem(k: string) {
    if (this.refuse) throw new DOMException('The operation is insecure.', 'SecurityError');
    return this.items.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    if (this.refuse) throw new DOMException('The operation is insecure.', 'SecurityError');
    let used = 0;
    for (const [key, text] of this.items) if (key !== k) used += key.length + text.length;
    if (used + k.length + v.length > this.room) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    this.items.set(k, v);
  }
  removeItem(k: string) {
    this.items.delete(k);
  }
}

storageContract('the Web Storage adapter', () => webStorage(new MemoryShelf()));

test("only the game's own items are listed, and others are left alone", async () => {
  const shelf = new MemoryShelf();
  shelf.items.set('someone-else', 'x');
  const s = webStorage(shelf);
  await s.write('save-00000001.json', 'game');
  expect(await s.list()).toEqual({ ok: true, value: ['save-00000001.json'] });
  expect(shelf.items.get(`${PREFIX}save-00000001.json`)).toBe('game');
  await s.remove('someone-else');
  expect(shelf.items.get('someone-else')).toBe('x');
});

test('a full storage answers full and keeps what was there', async () => {
  const shelf = new MemoryShelf();
  const s = webStorage(shelf);
  await s.write('a', 'first');
  shelf.room = 40;
  const r = await s.write('a', 'x'.repeat(100));
  expect(r.ok || r.why).toBe('full');
  expect(await s.read('a')).toEqual({ ok: true, value: 'first' });
});

test('a rename that finds no room keeps the old name', async () => {
  const shelf = new MemoryShelf();
  const s = webStorage(shelf);
  await s.write('draft', 'y'.repeat(30));
  shelf.room = 60;
  const r = await s.rename('draft', 'final');
  expect(r.ok).toBe(false);
  expect(await s.read('draft')).toEqual({ ok: true, value: 'y'.repeat(30) });
  expect((await s.read('final')).ok).toBe(false);
});

test('a storage the browser refuses answers failed, without throwing', async () => {
  const shelf = new MemoryShelf();
  shelf.refuse = true;
  const s = webStorage(shelf);
  for (const r of [await s.read('a'), await s.write('a', 'b'), await s.rename('a', 'b')]) expect(r.ok || r.why).toBe('failed');
});
