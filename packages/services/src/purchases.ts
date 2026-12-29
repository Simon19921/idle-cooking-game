// Purchases. The store is the truth; the save only mirrors it (architecture, section 4). The real adapter is RevenueCat or Play Billing (WO-11).
import { done, failed, ok, type Result } from './result.ts';

export type Product = { id: string; /** The price as the store shows it, in the player's money: never worked out by the game. */ price: string };

/**
 * One purchase. `token` is the store's id for it: grant each token once.
 * `pending`: paid with a method that takes time (cash at a shop): grant nothing yet, onChange() tells when it is bought.
 */
export type Purchase = { productId: string; token: string; state: 'pending' | 'bought' | 'refunded' };

export interface Purchases {
  products(): Promise<Result<Product[], 'offline' | 'failed'>>;
  buy(productId: string): Promise<Result<Purchase, 'cancelled' | 'unknown product' | 'offline' | 'failed'>>;
  /** What the store says the player owns: read at each start, and when the player asks to restore. */
  owned(): Promise<Result<Purchase[], 'offline' | 'failed'>>;
  /** Tells the store the reward was granted. Until then the store may refund the purchase by itself. */
  finish(token: string): Promise<Result<undefined, 'unknown token' | 'offline' | 'failed'>>;
  /** Called when a purchase changes later: a pending one is bought or dropped, a bought one is refunded. Answers a function that stops it. */
  onChange(listener: (purchase: Purchase) => void): () => void;
}

type Next = 'buy' | 'pend' | 'cancelled' | 'offline' | 'failed';

export class FakePurchases implements Purchases {
  /** Every purchase the store knows, by token; a dropped pending one is removed. */
  readonly store = new Map<string, Purchase>();
  readonly finished = new Set<string>();
  catalog: Product[];
  online = true;
  private next: Next[] = [];
  private listeners = new Set<(p: Purchase) => void>();
  private count = 0;

  constructor(catalog: Product[] = [{ id: 'remove_waiting', price: '$2.99' }]) {
    this.catalog = catalog;
  }

  /** What the next buys answer, in order; once used up, every buy goes through. */
  willPend(): void {
    this.next.push('pend');
  }
  willCancel(): void {
    this.next.push('cancelled');
  }
  willFail(why: 'offline' | 'failed' = 'failed'): void {
    this.next.push(why);
  }

  /** A pending purchase is paid. */
  complete(token: string): void {
    this.change(token, 'pending', 'bought');
  }
  /** A pending purchase is never paid, and disappears. */
  drop(token: string): void {
    const p = this.store.get(token);
    if (p?.state !== 'pending') return;
    this.store.delete(token);
    this.tell({ ...p, state: 'refunded' });
  }
  /** The store gives the money back. */
  refund(token: string): void {
    this.change(token, 'bought', 'refunded');
  }

  /** Only from the state a store allows: a refunded purchase is never bought again. */
  private change(token: string, from: Purchase['state'], state: Purchase['state']) {
    const p = this.store.get(token);
    if (p?.state !== from) return;
    const changed = { ...p, state };
    this.store.set(token, changed);
    this.tell(changed);
  }

  private tell(p: Purchase) {
    for (const listener of [...this.listeners]) {
      try {
        listener({ ...p });
      } catch {
        // A listener's fault is the game's to report, not the store's.
      }
    }
  }

  async products() {
    return this.online ? ok(this.catalog.map((p) => ({ ...p }))) : failed('offline', 'no connection');
  }

  async buy(productId: string) {
    if (!this.online) return failed('offline', 'no connection');
    if (!this.catalog.some((p) => p.id === productId)) return failed('unknown product', `the store has no product ${productId}`);
    const next = this.next.shift() ?? 'buy';
    if (next === 'cancelled' || next === 'offline' || next === 'failed') return failed(next, `the fake store was told to answer ${next}`);
    this.count += 1;
    const purchase: Purchase = { productId, token: `fake-token-${this.count}`, state: next === 'pend' ? 'pending' : 'bought' };
    this.store.set(purchase.token, purchase);
    return ok({ ...purchase });
  }

  async owned() {
    return this.online ? ok([...this.store.values()].map((p) => ({ ...p }))) : failed('offline', 'no connection');
  }

  async finish(token: string) {
    if (!this.online) return failed('offline', 'no connection');
    if (!this.store.has(token)) return failed('unknown token', `the store has no purchase ${token}`);
    this.finished.add(token);
    return done;
  }

  onChange(listener: (purchase: Purchase) => void) {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }
}
