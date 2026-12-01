import { defineConfig } from 'vitest/config'
import solid from 'vite-plugin-solid'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [solid()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    dedupe: ['solid-js'],
    conditions: ['development', 'browser'],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test-setup.ts'],
    env: { VITE_API_BASE_URL: 'https://api.test/v1', VITE_APP_NAME: 'HomeBooking', VITE_AUTH_REFRESH_PATH: '/auth/refresh' },
    server: { deps: { inline: ['homebooking-design', 'homebooking-kit'] } },
  },
})
