import { test, expect } from '@playwright/test';

test('member can change their name and the change persists after reload', async ({ page }) => {
  const givenName = page.getByRole('textbox', { name: 'Given name' });
  const familyName = page.getByRole('textbox', { name: 'Family name' });
  const displayedName = (name: string) =>
    page.getByRole('heading', { name, exact: true, level: 6 });

  await test.step('enter as Heath93 and see the current name', async () => {
    await page.goto('/welcome');
    await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
    await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();

    await expect(displayedName('Ted P')).toBeVisible();
  });

  await test.step('change the name on the Profile page', async () => {
    await page.getByRole('link', { name: 'Profile', exact: true }).click();
    await expect(page).toHaveURL('/profile');

    // Wait for the saved values to load so they cannot overwrite the new input.
    await expect(givenName).toHaveValue('Ted');
    await expect(familyName).toHaveValue('Parisian');

    await givenName.fill('Theodore');
    await familyName.fill('Quinn');

    // Wait for the save to finish so the reload cannot cancel it.
    const saved = page.waitForResponse(
      (response) =>
        ['fetch', 'xhr'].includes(response.request().resourceType()) &&
        ['POST', 'PUT', 'PATCH'].includes(response.request().method()),
    );
    await page.getByRole('button', { name: 'Update' }).click();
    expect((await saved).ok()).toBeTruthy();
  });

  await test.step('see the new name', async () => {
    await expect(displayedName('Theodore Q')).toBeVisible();
  });

  await test.step('keep the new name after a reload', async () => {
    await page.reload();

    await expect(givenName).toHaveValue('Theodore');
    await expect(familyName).toHaveValue('Quinn');
    await expect(displayedName('Theodore Q')).toBeVisible();
  });
});
