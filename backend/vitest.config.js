import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['tests/setup.js'],
    include: ['tests/**/*.test.js'],
    // Integration tests share one database, so run files one at a time.
    fileParallelism: false,
  },
});
