import { test, expect } from '@playwright/test';

test('member clears read alerts and they stay cleared after a reload', async ({ page }) => {
  const alerts = page.getByRole('main').getByRole('listitem');
  const clearButtons = alerts.getByRole('button', { name: 'Clear', exact: true });
  const alertCounter = (count: number) =>
    page.getByRole('banner').getByText(String(count), { exact: true });

  await test.step('enter as a member', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: 'Enter', exact: true }).click();
  });

  await test.step('open Alerts and see 8 alerts', async () => {
    await page.getByRole('link', { name: 'Alerts' }).click();

    await expect(alerts).toHaveCount(8);
    await expect(clearButtons).toHaveCount(8);
    for (const alert of await alerts.all()) {
      await expect(alert.getByRole('button', { name: 'Clear', exact: true })).toBeVisible();
    }
    await expect(alertCounter(8)).toBeVisible();
  });

  await test.step('clear two alerts', async () => {
    await clearButtons.first().click();
    await expect(alerts).toHaveCount(7);

    await clearButtons.first().click();
    await expect(alerts).toHaveCount(6);
    await expect(alertCounter(6)).toBeVisible();
  });

  await test.step('cleared alerts stay cleared after a reload', async () => {
    await page.reload();

    await expect(alerts).toHaveCount(6);
    await expect(alertCounter(6)).toBeVisible();
  });
});
