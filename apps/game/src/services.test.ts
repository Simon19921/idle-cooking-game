// The browser's clock passes the contract that any Clock must pass.
import { clockContract } from '@leftover-lane/services/contracts';
import { browserClock } from './services.ts';

clockContract('the browser clock', () => browserClock, (ms) => new Promise((done) => setTimeout(done, ms)));
