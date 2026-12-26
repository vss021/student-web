import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      // The API is reached through the dev server, so the session cookie is first-party.
      proxy: { '/api': env.DEV_API_TARGET || 'http://localhost:5000' },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './tests/setup.js',
      include: ['tests/**/*.test.{js,jsx}'],
      maxWorkers: 2,
      restoreMocks: true,
      testTimeout: 30_000,
    },
  }
})
