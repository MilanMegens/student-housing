import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // De integratietests gebruiken de echte database, dus niet tegelijk draaien
    fileParallelism: false,
  },
})
