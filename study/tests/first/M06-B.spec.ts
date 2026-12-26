import { test, expect } from '@playwright/test';

test('member can make two payments in a row', async ({ page }) => {
  const main = page.getByRole('main');
  const availableFunds = (amount: string) =>
    page.getByRole('heading', { name: amount, exact: true });

  await test.step('enter Pocketly and see the starting funds', async () => {
    await page.goto('/welcome');
    await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
    await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter', exact: true }).click();

    await expect(availableFunds('$1,509.53')).toBeVisible();
  });

  await test.step('send $10 to Kristian Bradtke for Coffee', async () => {
    await page.getByRole('link', { name: 'Move money', exact: true }).click();
    await main.getByRole('listitem').filter({ hasText: 'Kristian Bradtke' }).click();
    await main.getByRole('textbox', { name: 'How much' }).fill('10');
    await main.getByRole('textbox', { name: 'What is it for' }).fill('Coffee');
    await main.getByRole('button', { name: 'Send now' }).click();

    await expect(availableFunds('$1,499.53')).toBeVisible();
  });

  await test.step('send $15 to Darrel Ortiz for Taxi straight away', async () => {
    await main.getByRole('button', { name: 'Move more money' }).click();
    await main.getByRole('listitem').filter({ hasText: 'Darrel Ortiz' }).click();
    await expect(main.getByRole('heading', { name: 'Darrel Ortiz' })).toBeVisible();
    await main.getByRole('textbox', { name: 'How much' }).fill('15');
    await main.getByRole('textbox', { name: 'What is it for' }).fill('Taxi');
    await main.getByRole('button', { name: 'Send now' }).click();

    await expect(main.getByRole('heading', { name: 'Sent $15.00 for Taxi' })).toBeVisible();
    await expect(availableFunds('$1,484.53')).toBeVisible();
  });
});
