import { test, expect } from '@playwright/test';

// Seed file — used by Playwright MCP agents to initialize browser session.
// Do not remove or modify this file.
test('seed', async ({ page }) => {
  await expect(page).toBeDefined();
});
