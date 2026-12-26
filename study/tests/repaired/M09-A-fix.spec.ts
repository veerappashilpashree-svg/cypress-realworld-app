import { test, expect, type Page } from '@playwright/test';

// Finds a field by its accessible label or placeholder, or else by the visible
// caption just before it, for inputs that are not linked to their caption.
function field(page: Page, caption: string) {
  return page
    .getByLabel(caption)
    .or(page.getByPlaceholder(caption))
    .or(page.locator(`xpath=//*[normalize-space(text())="${caption}"]/following::input[1]`))
    .first();
}

test('member can change their name and the change persists after reload', async ({ page }) => {
  const givenName = field(page, 'Given name');
  const familyName = field(page, 'Family name');

  await test.step('Enter as Heath93', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();

    await expect(page.getByText('Ted P', { exact: true })).toBeVisible();
  });

  await test.step('Update the name in Profile', async () => {
    await page
      .getByRole('link', { name: 'Profile', exact: true })
      .or(page.getByRole('button', { name: 'Profile', exact: true }))
      .or(page.getByRole('tab', { name: 'Profile', exact: true }))
      .or(page.getByRole('menuitem', { name: 'Profile', exact: true }))
      .click();

    await expect(givenName).toBeVisible();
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
