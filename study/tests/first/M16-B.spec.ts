import { test, expect, type Page } from '@playwright/test';

const PASSCODE = 's3cret';

async function enter(page: Page, memberName: string) {
  await expect(page).toHaveURL('/welcome');
  await page.getByRole('textbox', { name: 'Member name' }).fill(memberName);
  await page.getByRole('textbox', { name: 'Passcode' }).fill(PASSCODE);
  await page.getByRole('button', { name: 'Enter' }).click();
  await expect(page).toHaveURL('/');
}

async function leave(page: Page) {
  await page.getByRole('button', { name: 'Leave' }).click();
  await expect(page).toHaveURL('/welcome');
}

test('a member is alerted when they receive money', async ({ page }) => {
  const alertCounter = page.getByRole('banner').locator('a[href="/alerts"]');

  await test.step('the recipient starts with 8 alerts', async () => {
    await page.goto('/welcome');
    await enter(page, 'Arvilla_Hegmann');
    await expect(alertCounter).toHaveText('8');
  });

  await test.step('the sender enters', async () => {
    await leave(page);
    await enter(page, 'Heath93');
  });

  await test.step('the sender moves $25 to Kristian Bradtke', async () => {
    await page.getByRole('banner').getByRole('link', { name: 'Move money' }).click();
    await page.getByRole('main').getByRole('listitem').filter({ hasText: 'Kristian Bradtke' }).click();
    await expect(page.getByRole('heading', { name: 'Kristian Bradtke' })).toBeVisible();

    await page.getByRole('textbox', { name: 'How much' }).fill('25');
    await page.getByRole('textbox', { name: 'What is it for' }).fill('Lunch');
    await page.getByRole('button', { name: 'Send now' }).click();

    await expect(page.getByRole('heading', { name: 'Sent $25.00 for Lunch' })).toBeVisible();
  });

  await test.step('the recipient has 9 alerts', async () => {
    await leave(page);
    await enter(page, 'Arvilla_Hegmann');
    await expect(alertCounter).toHaveText('9');
  });

  await test.step('the newest alert reports the received money', async () => {
    await page.getByRole('link', { name: 'Alerts', exact: true }).click();
    await expect(page).toHaveURL('/alerts');
    await expect(page.getByRole('main').getByRole('listitem').first()).toContainText(
      'Kristian Bradtke received money.',
    );
  });
});
