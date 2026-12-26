import { test, expect } from '@playwright/test';

test('member can send money to someone and see it in their activity', async ({ page }) => {
  const main = page.getByRole('main');
  const funds = (amount: string) =>
    page.getByRole('heading', { level: 6, name: amount, exact: true });

  await test.step('enter as Heath93 and check available funds', async () => {
    await page.goto('/welcome');
    await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
    await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();

    await expect(funds('$1,509.53')).toBeVisible();
  });

  await test.step('send $25 to Kristian Bradtke for lunch', async () => {
    await page.getByRole('link', { name: 'Move money', exact: true }).click();
    await main.getByRole('listitem').filter({ hasText: 'Kristian Bradtke' }).click();
    await page.getByRole('textbox', { name: 'How much' }).fill('25');
    await page.getByRole('textbox', { name: 'What is it for' }).fill('Lunch');
    await page.getByRole('button', { name: 'Send now' }).click();
  });

  await test.step('see the confirmation and the reduced funds', async () => {
    await expect(page.getByRole('heading', { name: 'Sent $25.00 for Lunch', exact: true })).toBeVisible();
    await expect(funds('$1,484.53')).toBeVisible();
  });

  await test.step('see the payment as the newest entry under "Just me"', async () => {
    await page.getByRole('link', { name: 'Back to activity' }).click();
    const justMe = page.getByRole('tab', { name: 'Just me' });
    await justMe.click();
    await expect(justMe).toHaveAttribute('aria-selected', 'true');

    const newest = main.getByRole('grid').getByRole('listitem').first();
    await expect(
      newest.getByText('Ted Parisian sent money to Kristian Bradtke', { exact: true }),
    ).toBeVisible();
    await expect(newest.getByText('Lunch', { exact: true })).toBeVisible();
    await expect(newest.getByText('-$25.00', { exact: true })).toBeVisible();
  });
});
