// The menus on the page: built once, then filled again from the view model a few times a second.
// It draws what `menus` says and sends the buttons' actions on; it never changes the game itself.
import type { Data } from '@leftover-lane/data';
import type { Action, Amount, State } from '@leftover-lane/rules';
import type { Words } from './format.ts';
import { type Button, type Freshness, type Menus, menus, spoken } from './model.ts';

/** Ink on plain paper, as the game starts (docs/LOOKS.md). Every target is at least 48 px, and nothing needs hover. */
const STYLE = `
html{scroll-padding-top:4.5rem}
.ll-top{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 12px;padding:10px 12px;font-weight:bold;font-size:1.25rem;position:sticky;top:0;z-index:1;background:#f1e6cf}
.ll-ticket{padding:0 12px 12px}
.ll-top small{font-weight:normal;font-size:.95rem}
.ll-panels{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:12px 12px 24px}
.ll-panel{background:#fffdf6;border:2px solid #2b1c18;border-radius:4px;padding:10px 12px;box-shadow:3px 3px 0 rgba(43,28,24,.18)}
.ll-panel[hidden],.ll-btn[hidden]{display:none!important}
.ll-soon{border-style:dashed;box-shadow:none;background:#f4ede0;color:#6b5d55}
.ll-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;padding-bottom:6px;border-bottom:1px dashed #2b1c18;font-size:.85rem;font-weight:bold;letter-spacing:.08em;text-transform:uppercase}
.ll-head .ll-order{font-size:1.35rem;letter-spacing:0;text-transform:none}
.ll-amount{min-height:3.6rem;flex:0 1 auto}
.ll-btn{box-sizing:border-box;max-width:100%;min-height:48px;min-width:48px;padding:6px 12px;border:2px solid #2b1c18;border-radius:6px;background:#fbf1dc;color:#2b1c18;font:bold 1rem Georgia,serif;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.ll-btn:active:not(:disabled){transform:translateY(1px);background:#efe2c6}
.ll-btn:disabled{border-style:dashed;color:#7d6c63;background:transparent}
.ll-btn .d{font-weight:normal;font-size:.9rem}
.ll-tap,.ll-start{width:100%;min-height:64px;font-size:1.25rem}
.ll-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:6px 0;border-top:1px dotted rgba(43,28,24,.4)}
.ll-row:first-of-type{border-top:0}
.ll-row>.ll-btn{margin-left:auto}
.ll-info{flex:1 1 8rem;min-width:0;display:flex;flex-direction:column;gap:2px}
.ll-name{font-weight:bold}
.ll-small{font-size:.9rem}
.ll-small:empty{display:none}
.ll-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,5rem),1fr));gap:8px}
.ll-step{display:flex;flex-direction:column;align-items:stretch;gap:4px;text-align:center;padding:4px;border:2px solid transparent;border-radius:4px}
.ll-step.slow{border-color:#b5452a}
.ll-step .ll-btn{padding:6px 4px}
.ll-flag{align-self:center;background:#b5452a;color:#fffdf6;padding:0 6px;border-radius:3px;font-size:.8rem}
.ll-flag[hidden]{display:inline;visibility:hidden}
.ll-chips{display:flex;flex-wrap:wrap;gap:4px 10px}
.ll-chip{display:inline-flex;align-items:center;gap:4px;font-size:.9rem}
.ll-chip i{width:14px;height:14px;box-sizing:border-box;border:1.5px solid #2b1c18;border-radius:50%;flex:none}
.ll-meter{height:10px;border:1px solid #2b1c18;border-radius:5px;margin:8px 0 4px;overflow:hidden}
.ll-meter i{display:block;height:100%;background:#2b1c18}
.ll-arrival{margin-bottom:12px}
.ll-joke{font-style:italic}
.ll-postcard{margin-top:10px;padding:10px;border:2px dashed #8a7a70;border-radius:4px;background:#f4ede0;color:#6b5d55;display:flex;flex-direction:column;gap:8px}
.ll-setting{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 12px}
.ll-setting input{width:24px;height:24px}
.ll-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
`;

/** Freshness is always a shape, a colour and a word. */
const FRESHNESS: Record<keyof Freshness, { part: number; colour: string }> = {
  fresh: { part: 100, colour: '#3f7d3a' },
  good: { part: 75, colour: '#e0b32a' },
  tired: { part: 50, colour: '#cc6f1f' },
};
/** A clean-out asks a second tap within this time. */
const CONFIRM_MS = 8000;

function make<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = className;
  parent?.append(e);
  return e;
}
const write = (e: HTMLElement, text: string) => {
  if (e.textContent !== text) e.textContent = text;
};

export class MenusView {
  /** The coins, above the kitchen. */
  readonly top = make('div', 'll-top');
  /** The order and its button, above the kitchen: it never moves while the screen grows. */
  readonly order = make('div', 'll-ticket');
  /** Everything below the kitchen. */
  readonly panels = make('div', 'll-panels');
  private readonly data: Data;
  private readonly words: Words;
  private readonly read: () => Readonly<State>;
  private readonly send: (action: Action) => void;
  private buying: Amount = 1;
  private armedUntil = 0;
  private readonly actions = new WeakMap<HTMLButtonElement, () => void>();
  private readonly lists = new WeakMap<HTMLElement, Map<string, HTMLElement>>();
  private readonly fill: ((m: Menus) => void)[] = [];

  /** `send` gives an action to the rules, through the game loop. */
  constructor(data: Data, words: Words, read: () => Readonly<State>, send: (action: Action) => void) {
    this.data = data;
    this.words = words;
    this.read = read;
    this.send = send;
    if (!document.getElementById('ll-style')) {
      const style = make('style', '', document.head);
      style.id = 'll-style';
      style.textContent = STYLE;
    }
    this.buildTop();
    this.buildArrival();
    this.buildTicket();
    this.buildUpgrades();
    this.buildLine();
    this.buildFridge();
    this.buildCards();
    this.buildGoals();
  }

  /** Fills every piece again from the game as it is now, and gives what it showed. */
  render(): Menus {
    const m = menus(this.read() as State, this.data, this.words, this.buying);
    for (const f of this.fill) f(m);
    return m;
  }

  private press(action: Action) {
    this.send(action);
    this.render();
  }

  private button(className: string, parent: HTMLElement): HTMLButtonElement {
    const b = make('button', `ll-btn ${className}`, parent);
    b.type = 'button';
    make('span', 'l', b);
    make('span', 'd', b);
    b.addEventListener('click', () => this.actions.get(b)?.());
    return b;
  }

  /** `onPress` replaces sending the button's action, for what is the screen's own business. */
  private setButton(b: HTMLButtonElement, m: (Omit<Button, 'action'> & { action?: Action }) | null, onPress?: () => void) {
    b.hidden = m === null;
    if (!m) return;
    const [label, detail] = b.children as unknown as [HTMLElement, HTMLElement];
    write(label, m.label);
    write(detail, m.detail);
    const name = spoken(m);
    if (b.getAttribute('aria-label') !== name) b.setAttribute('aria-label', name);
    b.disabled = !m.enabled;
    const action = m.action;
    this.actions.set(b, onPress ?? (() => action && this.press(action)));
  }

  private panel(title?: string, parent = this.panels): { box: HTMLElement; head: HTMLElement } {
    const box = make('section', 'll-panel', parent);
    const head = make('h2', 'll-head', box);
    if (title !== undefined) write(head, title);
    return { box, head };
  }

  /** Keeps one element per item, by key and in order: only what changed is touched. */
  private rows<T>(parent: HTMLElement, items: readonly T[], key: (item: T) => string, build: (row: HTMLElement) => void, fill: (row: HTMLElement, item: T) => void) {
    const known = this.lists.get(parent) ?? new Map<string, HTMLElement>();
    this.lists.set(parent, known);
    const wanted = new Set(items.map(key));
    for (const [k, row] of known) {
      if (wanted.has(k)) continue;
      row.remove();
      known.delete(k);
    }
    let before: Element | null = parent.firstElementChild;
    for (const item of items) {
      let row = known.get(key(item));
      if (!row) {
        row = make('div', 'll-row');
        build(row);
        known.set(key(item), row);
      }
      if (row !== before) parent.insertBefore(row, before);
      before = row.nextElementSibling;
      fill(row, item);
    }
  }

  private buildTop() {
    const coins = make('span', '', this.top);
    const rate = make('small', '', this.top);
    const compost = make('small', '', this.top);
    this.fill.push((m) => {
      write(coins, m.wallet.coins);
      write(rate, m.wallet.rate ?? '');
      write(compost, m.wallet.compost ?? '');
    });
  }

  /** After a clean-out: where the player is now, and what is different there. Gone once read. */
  private buildArrival() {
    const { box, head } = this.panel(undefined, this.order);
    box.classList.add('ll-arrival');
    box.setAttribute('role', 'status');
    const title = make('span', '', head);
    const lap = make('span', '', head);
    const rules = make('div', '', box);
    const start = this.button('ll-start', box);
    let read: number | undefined;
    this.fill.push(({ place }) => {
      // Opening the game is no arrival: only a change of place while it is played is.
      read ??= place.index;
      box.hidden = place.index === read;
      if (box.hidden) return;
      write(title, place.arrived);
      write(lap, place.lap);
      this.fillRules(rules, place.rules);
      this.setButton(start, { label: place.start, detail: '', enabled: true }, () => {
        read = place.index;
        this.render();
        this.order.querySelector<HTMLElement>('.ll-tap')?.focus({ preventScroll: true });
      });
    });
  }

  private fillRules(list: HTMLElement, rules: Menus['place']['rules']) {
    this.rows(list, rules, (r) => r.name, (row) => {
      const info = make('div', 'll-info', row);
      make('span', 'll-name', info);
      make('span', 'll-small', info);
    }, (row, r) => {
      const [name, how] = (row.firstElementChild as HTMLElement).children as unknown as [HTMLElement, HTMLElement];
      write(name, r.name);
      write(how, r.how);
    });
  }

  private buildTicket() {
    const { box, head } = this.panel(undefined, this.order);
    const title = make('span', '', head);
    const order = make('span', 'll-order', head);
    const tap = this.button('ll-tap', box);
    this.fill.push((m) => {
      write(title, m.ticket.order);
      write(order, m.ticket.dish);
      this.setButton(tap, m.ticket.tap);
    });
  }

  private buildUpgrades() {
    const { box, head } = this.panel();
    const title = make('span', '', head);
    const amount = this.button('ll-amount', head);
    const list = make('div', '', box);
    // Before they open, the same panel says what opens them, with how far the player is.
    const hint = make('div', 'll-small', box);
    const meter = make('div', 'll-meter', box);
    const fillBar = make('i', '', meter);
    this.fill.push((m) => {
      box.hidden = !m.upgrades && !m.soon;
      box.classList.toggle('ll-soon', !m.upgrades && !!m.soon);
      hint.hidden = meter.hidden = !!m.upgrades;
      amount.hidden = list.hidden = !m.upgrades;
      if (!m.upgrades) {
        if (!m.soon) return;
        write(title, m.soon.title);
        write(hint, m.soon.hint);
        fillBar.style.width = `${Math.round(m.soon.share * 100)}%`;
        return;
      }
      const u = m.upgrades;
      write(title, u.title);
      this.setButton(amount, { label: u.amount.label, detail: '', enabled: true }, () => {
        this.buying = u.amount.choose;
        this.render();
      });
      this.rows(list, u.dishes, (d) => d.id, (row) => {
        const info = make('div', 'll-info', row);
        make('span', 'll-name', info);
        make('span', 'll-small', info);
        make('span', 'll-small', info);
        this.button('', row);
      }, (row, d) => {
        const [info, b] = row.children as unknown as [HTMLElement, HTMLButtonElement];
        const [name, level, note] = info.children as unknown as HTMLElement[];
        write(name!, d.name);
        write(level!, d.buy ? [d.level, d.leftover].filter(Boolean).join(' · ') : '');
        write(note!, d.note ?? '');
        this.setButton(b, d.buy);
      });
    });
  }

  private buildLine() {
    const { box, head } = this.panel();
    const steps = make('div', 'll-steps', box);
    const cells = this.data.steps.map(() => {
      const cell = make('div', 'll-step', steps);
      const name = make('span', 'll-name', cell);
      const flag = make('span', 'll-flag', cell);
      write(flag, this.words('scene.slowest'));
      const speed = make('span', 'll-small', cell);
      return { cell, name, flag, speed, buy: this.button('', cell) };
    });
    this.fill.push((m) => {
      box.hidden = !m.line;
      if (!m.line) return;
      write(head, m.line.title);
      m.line.steps.forEach((s, i) => {
        const c = cells[i];
        if (!c) return;
        c.cell.classList.toggle('slow', s.slowest);
        c.flag.hidden = !s.slowest;
        write(c.name, s.name);
        write(c.speed, s.speed);
        this.setButton(c.buy, s.buy);
      });
    });
  }

  private buildFridge() {
    const { box, head } = this.panel();
    const list = make('div', '', box);
    const meter = make('div', 'll-meter', box);
    const fillBar = make('i', '', meter);
    const said = make('div', 'll-small', box);
    const compost = make('div', 'll-small', box);
    this.fill.push((m) => {
      box.hidden = !m.fridge;
      if (!m.fridge) return;
      const f = m.fridge;
      write(head, f.title);
      this.rows(list, f.leftovers, (l) => l.id, (row) => {
        const info = make('div', 'll-info', row);
        make('span', 'll-name', info);
        const chips = make('div', 'll-chips', info);
        for (const [k, look] of Object.entries(FRESHNESS)) {
          const chip = make('span', `ll-chip ${k}`, chips);
          // Drawn, not written: the circles of a font differ in size from one phone to the next.
          make('i', '', chip).style.background = `conic-gradient(${look.colour} ${look.part}%, #fffdf6 0)`;
          make('span', '', chip);
        }
      }, (row, l) => {
        const info = row.firstElementChild as HTMLElement;
        write(info.firstElementChild as HTMLElement, l.label);
        for (const k of Object.keys(FRESHNESS) as (keyof Freshness)[]) {
          const chip = info.querySelector(`.${k} span`);
          if (chip instanceof HTMLElement) write(chip, `${f.freshness[k]} ${l.counts[k]}`);
        }
      });
      fillBar.style.width = `${Math.round(f.share * 100)}%`;
      write(said, `${f.meter} · ${f.factor}`);
      write(compost, f.compost);
    });
  }

  private buildCards() {
    const { box, head } = this.panel();
    const list = make('div', '', box);
    this.fill.push((m) => {
      box.hidden = !m.cards;
      if (!m.cards) return;
      write(head, m.cards.title);
      this.rows(list, m.cards.list, (c) => c.id, (row) => {
        const info = make('div', 'll-info', row);
        make('span', 'll-name', info);
        make('span', 'll-small', info);
        make('span', 'll-small ll-joke', info);
        make('span', 'll-small', info);
        this.button('', row);
      }, (row, c) => {
        const [info, b] = row.children as unknown as [HTMLElement, HTMLButtonElement];
        const [name, effect, joke, owned] = info.children as unknown as HTMLElement[];
        write(name!, c.name);
        write(effect!, c.effect);
        write(joke!, c.joke);
        write(owned!, c.owned ? this.words('cards.owned') : '');
        this.setButton(b, c.buy);
      });
    });
  }

  private buildGoals() {
    const { box, head } = this.panel();
    const here = make('div', 'll-name', box);
    const rules = make('div', '', box);
    const next = make('p', 'll-name', box);
    const card = make('div', 'll-postcard', box);
    const title = make('span', 'll-name', card);
    const condition = make('span', 'll-small', card);
    const star = make('span', 'll-small', card);
    const go = this.button('', card);
    this.fill.push((m) => {
      box.hidden = !m.goals;
      if (!m.goals) return;
      const g = m.goals;
      write(head, g.title);
      write(here, `${m.place.here} · ${m.place.lap}`);
      this.fillRules(rules, m.place.rules);
      write(next, g.next ?? '');
      write(title, g.postcard.title);
      write(condition, g.postcard.condition);
      write(star, g.postcard.star);
      // Packing up leaves coins and dishes behind: a second tap says yes.
      const armed = performance.now() < this.armedUntil;
      const shown = armed && g.postcard.go.enabled ? { ...g.postcard.go, detail: this.words('postcard.confirm') } : g.postcard.go;
      this.setButton(go, shown, () => {
        if (performance.now() < this.armedUntil) {
          this.armedUntil = 0;
          this.press(g.postcard.go.action);
          window.scrollTo(0, 0); // the new place starts at its kitchen
        } else {
          this.armedUntil = performance.now() + CONFIRM_MS;
          this.render();
        }
      });
    });
  }
}
