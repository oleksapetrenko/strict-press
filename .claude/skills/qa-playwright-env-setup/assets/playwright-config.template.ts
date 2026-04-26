import { defineConfig, devices } from '@playwright/test';
import path from 'path';

const playwrightOutputDir = path.resolve(__dirname);
// SUITE_SLUG drives all output paths (e.g. "us-1-container-list").
// Auto-detected from the test path argument, or set via SUITE_SLUG env var.
const suiteArg = process.argv.find(a => /test-suites\/[\w-]+/.test(a));
const suiteSlug = process.env.SUITE_SLUG || suiteArg?.match(/test-suites\/([\w-]+)/)?.[1] || 'default';

export default defineConfig({
  testDir: path.join(playwrightOutputDir, 'test-suites'),
  testMatch: ['**/*.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : '50%',
  timeout: 15000, // 15 seconds per test (default is 30s)
  expect: {
    timeout: 10000, // 10 seconds for assertions (default is 5s)
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: path.join(playwrightOutputDir, 'playwright-report', suiteSlug), open: 'never' }],
    ['json', { outputFile: path.join(playwrightOutputDir, `results-${suiteSlug}.json`) }],
  ],
  use: {
    baseURL: process.env.BASE_URL,
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  outputDir: path.join(playwrightOutputDir, 'test-results', suiteSlug),
});
