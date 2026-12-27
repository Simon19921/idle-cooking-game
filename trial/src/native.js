import { registerPlugin, Capacitor } from '@capacitor/core';

export const isApp = Capacitor.isNativePlatform();
const Trial = registerPlugin('Trial');

/** What only Android knows. In a browser everything is null and the page's own numbers are used. */
export const native = {
  info: () => (isApp ? Trial.info() : Promise.resolve(null)),
  startFrames: () => (isApp ? Trial.startFrames() : Promise.resolve()),
  stopFrames: () => (isApp ? Trial.stopFrames() : Promise.resolve(null)),
};
