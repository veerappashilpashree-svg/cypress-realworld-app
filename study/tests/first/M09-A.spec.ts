import { test, expect } from '@playwright/test';

test('member can change their name and the change persists after reload', async ({ page }) => {
  const givenName = page.getByLabel('Given name');
  const familyName = page.getByLabel('Family name');

  await test.step('Enter as Heath93', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();

    await expect(page.getByText('Ted P', { exact: true })).toBeVisible();
  });

  await test.step('Update the name in Profile', async () => {
    await page.getByRole('link', { name: 'Profile' }).click();
    await givenName.fill('Theodore');
    await familyName.fill('Quinn');
    await page.getByRole('button', { name: 'Update' }).click();
  });

  await test.step('The new name is shown', async () => {
    await expect(page.getByText('Theodore Q', { exact: true })).toBeVisible();
    await expect(page.getByText('Ted P', { exact: true })).toBeHidden();
  });

  await test.step('The new name persists after reload', async () => {
    await page.reload();

    await expect(givenName).toHaveValue('Theodore');
    await expect(familyName).toHaveValue('Quinn');
    await expect(page.getByText('Theodore Q', { exact: true })).toBeVisible();
  });
});
