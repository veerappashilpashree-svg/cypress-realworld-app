import { test, expect } from '@playwright/test';

test('a new member is told when the passcodes do not match', async ({ page }) => {
  await page.goto('/join');

  const passcode = page.getByLabel('Passcode', { exact: true });
  const repeatPasscode = page.getByLabel('Repeat passcode', { exact: true });
  const mismatchMessage = page.getByText('Passcodes do not match', { exact: true });
  const joinButton = page.getByRole('button', { name: 'Join', exact: true });

  await test.step('fill in the details with different passcodes', async () => {
    await page.getByLabel('Given name', { exact: true }).fill('Nia');
    await page.getByLabel('Family name', { exact: true }).fill('Okoro');
    await page.getByLabel('Member name', { exact: true }).fill('niaok');
    await passcode.fill('harbour9');
    await repeatPasscode.fill('harbour8');
    await repeatPasscode.blur();
  });

  await test.step('the mismatch is pointed out and joining is blocked', async () => {
    await expect(mismatchMessage).toBeVisible();
    await expect(joinButton).toBeVisible();
    await expect(joinButton).toBeDisabled();
  });

  await test.step('correcting the repeated passcode allows joining', async () => {
    await repeatPasscode.fill('harbour9');
    await repeatPasscode.blur();

    await expect(mismatchMessage).toBeHidden();
    await expect(joinButton).toBeEnabled();
  });
});
