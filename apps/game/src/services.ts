// The services the browser build uses: every one a fake (WO-09), except the clock, which must really move.
import { type Clock, createFakes, type Reading } from '@leftover-lane/services';

/** The page's clocks: `performance.now` counts from the page's opening, and a browser has no boot count (docs/ARCHITECTURE.md#game-time). */
export const browserClock: Clock = {
  read(): Reading {
    const now = new Date();
    return { uptime: performance.now(), boots: null, wall: now.getTime(), zone: -now.getTimezoneOffset() };
  },
};

export const services = createFakes(browserClock);
