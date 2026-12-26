import { test, expect } from '@playwright/test';

test('profile mistakes are pointed out and block the update until fixed', async ({ page }) => {
  const email = page.getByLabel('Email address', { exact: true });
  const mobile = page.getByLabel('Mobile', { exact: true });
  const emailError = page.getByText('Must contain a valid email address', { exact: true });
  const mobileError = page.getByText('Mobile number is not valid', { exact: true });
  const update = page.getByRole('button', { name: 'Update', exact: true });

  await test.step('enter as the member', async () => {
    await page.goto('/');
    await page.getByLabel('Member name', { exact: true }).fill('Heath93');
    await page.getByLabel('Passcode', { exact: true }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter', exact: true }).click();
  });

  await test.step('enter an invalid email address and mobile number', async () => {
    await page.getByRole('link', { name: 'Profile', exact: true }).click();
    await email.fill('ted.example');
    await mobile.fill('12');
    await mobile.blur();
  });

  await test.step('see both messages and a disabled Update button', async () => {
    await expect(emailError).toBeVisible();
    await expect(mobileError).toBeVisible();
    await expect(update).toBeDisabled();
  });

  await test.step('correct both values', async () => {
    await email.fill('ted@example.com');
    await mobile.fill('398-225-9911');
    await mobile.blur();

    await expect(email).toHaveValue('ted@example.com');
    await expect(mobile).toHaveValue('398-225-9911');
    await expect(emailError).toBeHidden();
    await expect(mobileError).toBeHidden();
    await expect(update).toBeEnabled();
  });
});
