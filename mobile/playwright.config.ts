import { defineConfig } from '@playwright/test';

const webUrl = process.env.MUNDIABUS_WEB_URL ?? 'http://localhost:8081';
const webPort = new URL(webUrl).port || '8081';

export default defineConfig({
  testDir: './e2e',
  timeout: 90000,
  expect: { timeout: 15000 },
  workers: 1,
  reporter: 'list',
  webServer: {
    command: `npm start -- --offline --port ${webPort}`,
    url: webUrl,
    reuseExistingServer: true,
    timeout: 120000,
  },
  use: {
    baseURL: webUrl,
    viewport: { width: 390, height: 844 },
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : undefined),
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
