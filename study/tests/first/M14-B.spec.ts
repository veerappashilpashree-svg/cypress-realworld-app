import { test, expect, type Page } from '@playwright/test';

async function enter(page: Page, memberName: string, passcode: string) {
  await page.getByRole('textbox', { name: 'Member name' }).fill(memberName);
  await page.getByRole('textbox', { name: 'Passcode' }).fill(passcode);
  await page.getByRole('button', { name: 'Enter', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: `@${memberName}`, exact: true }),
  ).toBeVisible();
}

test('other members see my new name', async ({ page }) => {
  await test.step('enter as Heath93', async () => {
    await page.goto('/welcome');
    await enter(page, 'Heath93', 's3cret');
  });

  await test.step('change my given name to Theodore', async () => {
    await page.getByRole('link', { name: 'Profile', exact: true }).click();

    const givenName = page.getByRole('textbox', { name: 'Given name' });
    // Wait for the saved details to load so they cannot overwrite the new value
    await expect(givenName).toHaveValue('Ted');
    await givenName.fill('Theodore');
    await page.getByRole('button', { name: 'Update', exact: true }).click();

    await expect(
      page.getByRole('heading', { name: 'Theodore P', exact: true }),
    ).toBeVisible();
  });

  await test.step('leave and enter as Arvilla_Hegmann', async () => {
    await page.getByRole('button', { name: 'Leave', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Welcome back' }),
    ).toBeVisible();
    await enter(page, 'Arvilla_Hegmann', 's3cret');
  });

  await test.step('see only the new name under Move money', async () => {
    await page.getByRole('link', { name: 'Move money', exact: true }).click();
    await expect(page).toHaveURL(/\/move-money/);

    const main = page.getByRole('main');
    // The new name must appear first, which shows the list has loaded
    await expect(main.getByText('Theodore Parisian', { exact: true })).toBeVisible();
    await expect(main.getByText('Ted Parisian', { exact: true })).toHaveCount(0);
  });
});
