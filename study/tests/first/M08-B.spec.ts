import { test, expect } from '@playwright/test';

test('mistakes in bank details are pointed out before the bank can be linked', async ({ page }) => {
  await test.step('Enter as Heath93', async () => {
    await page.goto('/welcome');
    await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
    await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: '@Heath93' })).toBeVisible();
  });

  await test.step('Open "Linked banks" and press "Add bank"', async () => {
    await page.getByRole('link', { name: 'Linked banks', exact: true }).click();
    await expect(page).toHaveURL('/linked-banks');

    await page.getByRole('link', { name: 'Add bank' }).click();
    await expect(page).toHaveURL('/linked-banks/add');
    await expect(page.getByRole('heading', { name: 'Link a bank' })).toBeVisible();
  });

  const bankName = page.getByRole('textbox', { name: 'Name of bank' });
  const branchCode = page.getByRole('textbox', { name: 'Branch code' });
  const accountCode = page.getByRole('textbox', { name: 'Your account code' });
  const linkBank = page.getByRole('button', { name: 'Link bank' });
  const bankNameError = page.getByText('Must contain at least 5 characters', { exact: true });
  const branchCodeError = page.getByText('Must be a 9-digit branch code', { exact: true });

  await test.step('Invalid details are pointed out and cannot be submitted', async () => {
    await bankName.fill('Bay');
    await branchCode.fill('12345');
    await branchCode.press('Tab');

    await expect(accountCode).toBeFocused();
    await expect(bankNameError).toBeVisible();
    await expect(branchCodeError).toBeVisible();
    await expect(linkBank).toBeDisabled();
  });

  await test.step('Corrected details clear the messages and can be submitted', async () => {
    await bankName.fill('Bay Savings');
    await branchCode.fill('987654321');
    await accountCode.fill('123456789');
    await accountCode.press('Tab');

    await expect(bankNameError).toBeHidden();
    await expect(branchCodeError).toBeHidden();
    await expect(linkBank).toBeEnabled();
  });
});
