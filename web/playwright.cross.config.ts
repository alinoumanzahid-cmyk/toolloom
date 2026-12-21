import { defineConfig, devices } from '@playwright/test';

// Cross-browser run: Firefox and Safari's engine (WebKit), desktop and an iPhone-sized screen.
// Use:  npx playwright test -c playwright.cross.config.ts
export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  use: { baseURL: 'http://localhost:3100' },
  projects: [
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
    { name: 'safari', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } } },
    { name: 'iphone', use: { ...devices['iPhone 14'] } },
  ],
  webServer: {
    command: 'npm run build && npx next start -p 3100',
    url: 'http://localhost:3100',
    reuseExistingServer: true,
    env: { SHORTENER_STORE: 'memory' },
    timeout: 240_000,
  },
});
