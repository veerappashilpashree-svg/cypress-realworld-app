import { test, expect } from '@playwright/test';

test('a member clears read alerts and they stay cleared after a reload', async ({ page }) => {
  const main = page.getByRole('main');
  const alerts = main.getByRole('listitem');
  const clearButtons = main.getByRole('button', { name: 'Clear', exact: true });
  const counter = page.getByRole('banner').locator('a[href="/alerts"]');

  await test.step('enter as Heath93', async () => {
    await page.goto('/welcome');
    await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
    await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter', exact: true }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: '@Heath93' })).toBeVisible();
  });

  await test.step('open Alerts and see 8 alerts', async () => {
    await page.getByRole('link', { name: 'Alerts', exact: true }).click();

    await expect(page).toHaveURL('/alerts');
    await expect(main.getByRole('heading', { name: 'Alerts', level: 2 })).toBeVisible();
    await expect(alerts).toHaveCount(8);
    await expect(clearButtons).toHaveCount(8);
    await expect(alerts.filter({ has: page.getByRole('button', { name: 'Clear', exact: true }) })).toHaveCount(8);
    await expect(counter).toHaveText('8');
  });

  const initialAlerts = await alerts.allTextContents();
  const remainingAlerts = initialAlerts.slice(2);

  await test.step('clear two alerts', async () => {
    for (const expectedCount of [7, 6]) {
      // Wait for the change to be saved, so the later reload cannot cancel it.
      const saved = page.waitForResponse((response) =>
        ['POST', 'PUT', 'PATCH', 'DELETE'].includes(response.request().method()),
      );
      await clearButtons.first().click();
      expect((await saved).ok()).toBeTruthy();

      await expect(alerts).toHaveCount(expectedCount);
      await expect(counter).toHaveText(String(expectedCount));
    }

    await expect(clearButtons).toHaveCount(6);
    await expect(alerts).toHaveText(remainingAlerts);
  });

  await test.step('the cleared alerts stay cleared after a reload', async () => {
    await page.reload();

    await expect(alerts).toHaveCount(6);
    await expect(clearButtons).toHaveCount(6);
    await expect(alerts).toHaveText(remainingAlerts);
    await expect(counter).toHaveText('6');
  });
});
