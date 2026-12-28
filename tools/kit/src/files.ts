// Small helpers shared by the kit. A "workspace" is the folder of one business: the one that holds its ops/ folder.
import { existsSync, readFileSync } from 'node:fs';

export const isDate = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toJSON()?.slice(0, 10) === s;

export const isText = (s: unknown): s is string => typeof s === 'string' && s.trim() !== '';

export type Fields = Record<string, unknown>;
export const isFields = (v: unknown): v is Fields => typeof v === 'object' && v !== null && !Array.isArray(v);

export const readIfThere = (path: string): string | undefined => (existsSync(path) ? readFileSync(path, 'utf8') : undefined);
