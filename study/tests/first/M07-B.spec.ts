import { test, expect } from '@playwright/test';

test('member can unlink a bank so that it can no longer be used', async ({ page }) => {
  const main = page.getByRole('main');
  const harbourBank = main.getByRole('listitem').filter({ hasText: 'Harbour Bank' });
  const otherBank = main.getByRole('listitem').filter({ hasText: "Waters, King and O'Reilly Bank" });

  await test.step('enter as Heath93', async () => {
    await page.goto('/welcome');
    await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();

    await expect(page.getByRole('heading', { name: '@Heath93' })).toBeVisible();
  });

  await test.step('open "Linked banks" and press "Add bank"', async () => {
    await page.getByRole('link', { name: 'Linked banks' }).click();
    await expect(main.getByRole('heading', { name: 'Linked banks' })).toBeVisible();

    await main.getByRole('link', { name: 'Add bank' }).click();
    await expect(main.getByRole('heading', { name: 'Link a bank' })).toBeVisible();
  });

  await test.step('link Harbour Bank', async () => {
    await main.getByRole('textbox', { name: 'Name of bank' }).fill('Harbour Bank');
    await main.getByRole('textbox', { name: 'Branch code' }).fill('987654321');
    await main.getByRole('textbox', { name: 'Your account code' }).fill('123456789');
    await main.getByRole('button', { name: 'Link bank' }).click();

    await expect(harbourBank.getByText('Harbour Bank', { exact: true })).toBeVisible();
  });

  await test.step('unlink Harbour Bank', async () => {
    await harbourBank.getByRole('button', { name: 'Unlink' }).click();

    await expect(harbourBank.getByText('Harbour Bank (Deleted)', { exact: true })).toBeVisible();
    await expect(harbourBank.getByRole('button', { name: 'Unlink' })).toHaveCount(0);
  });

  await test.step('the other bank can still be unlinked', async () => {
    await expect(otherBank.getByRole('button', { name: 'Unlink' })).toBeVisible();
  });
});
