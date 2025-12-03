import { test, expect } from '@playwright/test';

test.describe('offline -> sync e2e (skeleton)', () => {
  test('should create a record offline then sync', async ({ page }) => {
    // NOTE: This is a skeleton. In CI, ensure the app is served at http://localhost:5173
    await page.goto('http://localhost:5173');
    await expect(page.locator('text=Dashboard')).toBeVisible();
    // TODO: simulate offline create (e.g., click Add User), bring up CouchDB, verify replication
  });
});
