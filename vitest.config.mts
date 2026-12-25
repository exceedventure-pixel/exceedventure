import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    globalSetup: ['./tests/support/int-database.mjs'],
    include: ['tests/int/**/*.int.spec.ts'],
    // The files share one database.
    fileParallelism: false,
  },
})
