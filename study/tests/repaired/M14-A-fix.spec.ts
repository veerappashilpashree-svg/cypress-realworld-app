import { test, expect, type Page } from '@playwright/test';

const PASSCODE = 's3cret';

async function enter(page: Page, memberName: string): Promise<void> {
  await page.getByLabel('Member name').fill(memberName);
  await page.getByLabel('Passcode').fill(PASSCODE);
  await page.getByRole('button', { name: 'Enter' }).click();
}

function navigationItem(page: Page, name: string) {
  return page
    .getByRole('link', { name, exact: true })
    .or(page.getByRole('button', { name, exact: true }));
}

test('other members see my new name', async ({ page }) => {
  await test.step('enter as Heath93', async () => {
    await page.goto('/');
    await enter(page, 'Heath93');
    await expect(navigationItem(page, 'Profile')).toBeVisible();
  });

  await test.step('change my given name to Theodore', async () => {
    await navigationItem(page, 'Profile').click();
    // The field is not found by label, so locate it by its placeholder.
    const givenName = page.getByPlaceholder('Given name');
    await givenName.fill('Theodore');
    await page.getByRole('button', { name: 'Update' }).click();
    // The word boundary stops "Theodore Parisian" from satisfying this check.
    await expect(page.getByText(/\bTheodore P\b/).first()).toBeVisible();
  });

  await test.step('leave and enter as Arvilla_Hegmann', async () => {
    await navigationItem(page, 'Leave').click();
    await expect(page.getByLabel('Member name')).toBeVisible();
    await enter(page, 'Arvilla_Hegmann');
    await expect(navigationItem(page, 'Move money')).toBeVisible();
  });

  await test.step('see only the new name when moving money', async () => {
    await navigationItem(page, 'Move money').click();
    // Confirm the list has loaded before checking that the old name is absent.
    await expect(page.getByText('Theodore Parisian').first()).toBeVisible();
    await expect(page.getByText('Ted Parisian')).toHaveCount(0);
  });
});
