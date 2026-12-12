import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

const isCI = !!process.env.CI;

/**
 * The store rate-limits aggressive traffic (HTTP 429), so we keep the
 * number of workers low and allow a retry to absorb transient throttling.
 */
export default defineConfig({
  testDir: './tests',
  // Leaves room to wait out a 60s rate-limit pause and still finish the test
  timeout: isCI ? 240_000 : 150_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 1,
  workers: Number(process.env.WORKERS ?? 2),
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    // Shows each failed test as an annotation on the GitHub Actions run page
    ...(isCI ? [['github'] as const] : []),
  ],
  outputDir: 'test-results',
  use: {
    baseURL: process.env.BASE_URL ?? 'https://sauce-demo.myshopify.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    locale: 'en-GB',
    timezoneId: 'Europe/London',
  },
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } },
    },
  ],
});
