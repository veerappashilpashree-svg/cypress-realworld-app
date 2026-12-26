import { test, expect } from '@playwright/test';

test('a member can unlink a bank so that it can no longer be used', async ({ page }) => {
  const banks = page.getByRole('listitem');
  const harbourBank = banks.filter({ hasText: 'Harbour Bank' });
  const otherBank = banks.filter({ hasText: "Waters, King and O'Reilly Bank" });

  // The bank form's captions may not be programmatically tied to their inputs,
  // so also match by placeholder or by the first input after the caption text.
  const bankField = (caption: string) =>
    page
      .getByLabel(caption)
      .or(page.getByPlaceholder(caption))
      .or(page.locator(`xpath=//*[starts-with(normalize-space(text()), "${caption}")]/following::input[1]`))
      .first();

  await test.step('Enter as Heath93', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: /enter/i }).click();
  });

  await test.step('Open "Linked banks" and press "Add bank"', async () => {
    await page
      .getByRole('link', { name: 'Linked banks' })
      .or(page.getByRole('button', { name: 'Linked banks' }))
      .click();
    await expect(otherBank).toBeVisible();
    await expect(harbourBank).toHaveCount(0);

    await page
      .getByRole('button', { name: 'Add bank' })
      .or(page.getByRole('link', { name: 'Add bank' }))
      .click();
  });

  await test.step('Link Harbour Bank', async () => {
    await bankField('Name of bank').fill('Harbour Bank');
    await bankField('Branch code').fill('987654321');
    await bankField('Your account code').fill('123456789');
    await page.getByRole('button', { name: 'Link bank' }).click();

    await expect(harbourBank).toBeVisible();
    await expect(harbourBank).not.toContainText('(Deleted)');
  });

  await test.step('Unlink Harbour Bank', async () => {
    await harbourBank.getByRole('button', { name: 'Unlink', exact: true }).click();

    await expect(harbourBank).toContainText('Harbour Bank (Deleted)');
    await expect(harbourBank.getByRole('button', { name: 'Unlink', exact: true })).toHaveCount(0);
  });

  await test.step('The other bank can still be unlinked', async () => {
    await expect(otherBank.getByRole('button', { name: 'Unlink', exact: true })).toBeVisible();
  });
});
