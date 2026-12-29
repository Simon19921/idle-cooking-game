// The saved game: its format, checksum, migrations, copies and export code. Progress lives on the phone only: losing it is the worst thing this game can do.
export { fromCode, toCode } from './code.ts';
export { decode, encode, FORMAT, type Read, type Saved, type TimeMark } from './format.ts';
export { COPIES, type Files, type Kept, type Loaded, openStore, type Store } from './store.ts';
