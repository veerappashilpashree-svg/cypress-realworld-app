import { test, expect } from '@playwright/test';

test('mismatched passcodes are pointed out and block joining until corrected', async ({ page }) => {
  await page.goto('/join');

  const passcode = page.getByRole('textbox', { name: 'Passcode', exact: true });
  const repeatPasscode = page.getByRole('textbox', { name: 'Repeat passcode', exact: true });
  const joinButton = page.getByRole('button', { name: 'Join', exact: true });
  const mismatchMessage = page.getByText('Passcodes do not match', { exact: true });

  await page.getByRole('textbox', { name: 'Given name', exact: true }).fill('Nia');
  await page.getByRole('textbox', { name: 'Family name', exact: true }).fill('Okoro');
  await page.getByRole('textbox', { name: 'Member name', exact: true }).fill('niaok');
  await passcode.fill('harbour9');
  await repeatPasscode.fill('harbour8');
  await repeatPasscode.blur();

  await expect(mismatchMessage).toBeVisible();
  await expect(joinButton).toBeDisabled();

  await repeatPasscode.fill('harbour9');
  await repeatPasscode.blur();

  await expect(mismatchMessage).toBeHidden();
  await expect(joinButton).toBeEnabled();
});
