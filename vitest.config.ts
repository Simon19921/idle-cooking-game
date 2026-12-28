import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['{packages,apps}/*/src/**/*.test.{ts,tsx,mts,cts}', 'tools/{src,kit/src}/**/*.test.{ts,tsx,mts,cts}'] },
});
