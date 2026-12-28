// The export code: a saved game as one line of plain letters, that a message or a note doesn't change.
import { decode, encode, type Read, type Saved } from './format.ts';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const START = 'LANE-';

export function toCode(saved: Saved): string {
  // Only plain characters go in: the others are written as \u00e9, which JSON reads back.
  const text = encode(saved).replace(/[^ -~]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
  let code = '';
  for (let i = 0; i < text.length; i += 3) {
    const left = Math.min(3, text.length - i);
    const bits = (text.charCodeAt(i) << 16) | ((left > 1 ? text.charCodeAt(i + 1) : 0) << 8) | (left > 2 ? text.charCodeAt(i + 2) : 0);
    for (let n = 0; n <= left; n++) code += LETTERS[(bits >> (18 - 6 * n)) & 63];
  }
  return START + code;
}

/** Reads a pasted code. Spaces and line breaks added on the way don't matter. */
export function fromCode(pasted: string): Read {
  const code = pasted.replace(/\s+/g, '');
  if (!code.startsWith(START)) return { kind: 'broken', why: 'it is not a code of this game' };
  let text = '';
  let bits = 0;
  let have = 0;
  for (const letter of code.slice(START.length)) {
    const value = LETTERS.indexOf(letter);
    if (value < 0) return { kind: 'broken', why: 'it holds a character that no code has' };
    bits = ((bits << 6) | value) & 0xffff;
    have += 6;
    if (have >= 8) {
      have -= 8;
      text += String.fromCharCode((bits >> have) & 0xff);
    }
  }
  return decode(text);
}
