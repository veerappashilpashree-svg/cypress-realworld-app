import { test, expect } from '@playwright/test';

test('member is told about mistakes in bank details before linking a bank', async ({ page }) => {
  await test.step('Enter as a member', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();
  });

  await test.step('Open "Linked banks" and add a bank', async () => {
    await page.getByRole('link', { name: 'Linked banks' }).click();
    // "Add bank" is not exposed as a button, so also accept a link or plain clickable text.
    await page
      .getByRole('link', { name: 'Add bank' })
      .or(page.getByText('Add bank', { exact: true }))
      .first()
      .click();
  });

  const bankName = page.getByLabel('Name of bank');
  const branchCode = page.getByLabel('Branch code', { exact: true });
  const accountCode = page.getByLabel('Your account code');
  const linkBank = page.getByRole('button', { name: 'Link bank' });
  const nameError = page.getByText('Must contain at least 5 characters');
  const branchError = page.getByText('Must be a 9-digit branch code');

  await test.step('Invalid details show messages and block linking', async () => {
    await bankName.fill('Bay');
    await branchCode.fill('12345');
    await branchCode.press('Tab');

    await expect(nameError).toBeVisible();
    await expect(branchError).toBeVisible();
    await expect(linkBank).toBeDisabled();
  });

  await test.step('Valid details clear the messages and allow linking', async () => {
    await bankName.fill('Bay Savings');
    await branchCode.fill('987654321');
    await accountCode.fill('123456789');
    await accountCode.press('Tab');

    await expect(nameError).toBeHidden();
    await expect(branchError).toBeHidden();
    await expect(linkBank).toBeEnabled();
  });
});
