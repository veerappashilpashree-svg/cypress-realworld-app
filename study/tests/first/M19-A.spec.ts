import { test, expect } from '@playwright/test';

test('member is told what is missing when entering and can correct it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();

  const memberName = page.getByLabel('Member name', { exact: true });
  const passcode = page.getByLabel('Passcode', { exact: true });
  const enterButton = page.getByRole('button', { name: 'Enter', exact: true });

  await test.step('an emptied member name is reported as required', async () => {
    await memberName.pressSequentially('Heath93');
    await expect(memberName).toHaveValue('Heath93');
    await memberName.clear();
    await memberName.press('Tab');

    await expect(page.getByText('Member name is required', { exact: true })).toBeVisible();
  });

  await test.step('a short passcode is reported', async () => {
    await passcode.pressSequentially('abc');
    await passcode.press('Tab');

    await expect(
      page.getByText('Passcode must contain at least 4 characters', { exact: true }),
    ).toBeVisible();
  });

  await test.step('the Enter button cannot be pressed', async () => {
    await expect(enterButton).toBeDisabled();
  });

  await test.step('valid details let the member enter', async () => {
    await memberName.fill('Heath93');
    await passcode.fill('s3cret');
    await expect(enterButton).toBeEnabled();
    await enterButton.click();

    await expect(page.getByText('@Heath93', { exact: true })).toBeVisible();
  });
});
