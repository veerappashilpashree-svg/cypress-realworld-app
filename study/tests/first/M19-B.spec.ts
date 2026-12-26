import { test, expect } from '@playwright/test';

test('member is told what is missing when entering, then can correct it', async ({ page }) => {
  await page.goto('/welcome');
  await expect(page.getByRole('heading', { name: 'Welcome back', level: 1 })).toBeVisible();

  const memberName = page.getByRole('textbox', { name: 'Member name' });
  const passcode = page.getByRole('textbox', { name: 'Passcode' });
  const enter = page.getByRole('button', { name: 'Enter', exact: true });

  await test.step('emptying the member name shows that it is required', async () => {
    await memberName.pressSequentially('Heath93');
    await expect(memberName).toHaveValue('Heath93');
    await memberName.clear();
    await memberName.press('Tab');

    await expect(passcode).toBeFocused();
    await expect(page.getByText('Member name is required', { exact: true })).toBeVisible();
  });

  await test.step('a short passcode shows the minimum length', async () => {
    await passcode.pressSequentially('abc');
    await passcode.press('Tab');

    await expect(passcode).not.toBeFocused();
    await expect(
      page.getByText('Passcode must contain at least 4 characters', { exact: true }),
    ).toBeVisible();
  });

  await test.step('the Enter button cannot be pressed', async () => {
    await expect(enter).toBeDisabled();
  });

  await test.step('valid details let the member enter', async () => {
    await memberName.fill('Heath93');
    await passcode.fill('s3cret');
    await expect(enter).toBeEnabled();
    await enter.click();

    await expect(page.getByText('@Heath93', { exact: true })).toBeVisible();
  });
});
