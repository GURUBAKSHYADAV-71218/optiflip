import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Static single-page build. No server, no environment variables required.
export default defineConfig({
  plugins: [react()],
  build: { target: 'es2020' },
  // Unit tests live beside the source; Playwright specs in e2e/ are run by `npm run test:e2e`.
  test: { include: ['src/**/*.test.{ts,tsx}'], environment: 'node' },
});
