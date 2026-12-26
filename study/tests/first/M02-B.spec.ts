import { test, expect } from '@playwright/test';

test('a member can ask another member for money', async ({ page }) => {
  const main = page.getByRole('main');
  const availableFunds = page.getByRole('heading', { name: '$1,509.53', exact: true });

  await test.step('enter as Heath93', async () => {
    await page.goto('/welcome');
    await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
    await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: '@Heath93', exact: true })).toBeVisible();
    await expect(availableFunds).toBeVisible();
  });

  await test.step('ask Kristian Bradtke for $40.00', async () => {
    await page.getByRole('link', { name: 'Move money', exact: true }).click();
    await main.getByRole('listitem').filter({ hasText: 'Kristian Bradtke' }).click();
    await expect(main.getByRole('heading', { name: 'Kristian Bradtke', exact: true })).toBeVisible();

    await main.getByRole('textbox', { name: 'How much' }).fill('40');
    await main.getByRole('textbox', { name: 'What is it for' }).fill('Tickets');
    await main.getByRole('button', { name: 'Ask for it' }).click();
  });

  await test.step('see the confirmation with unchanged funds', async () => {
    await expect(
      main.getByRole('heading', { name: 'Asked for $40.00 for Tickets', exact: true }),
    ).toBeVisible();
    await expect(availableFunds).toBeVisible();
  });

  await test.step('find the request as the newest entry under Just me', async () => {
    await main.getByRole('link', { name: 'Back to activity' }).click();

    const justMe = page.getByRole('tab', { name: 'Just me' });
    await justMe.click();
    await expect(justMe).toHaveAttribute('aria-selected', 'true');

    const newestEntry = main.getByRole('listitem').first();
    await expect(
      newestEntry.getByText('Ted Parisian asked Kristian Bradtke', { exact: true }),
    ).toBeVisible();
    await expect(newestEntry.getByText('Tickets', { exact: true })).toBeVisible();
    await expect(newestEntry.getByText('+$40.00', { exact: true })).toBeVisible();
    await expect(availableFunds).toBeVisible();
  });
});
