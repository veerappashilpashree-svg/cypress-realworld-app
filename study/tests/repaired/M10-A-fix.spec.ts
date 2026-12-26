import { test, expect } from '@playwright/test';

test('profile mistakes are pointed out and block the update until fixed', async ({ page }) => {
  // The exact label "Email address" matched nothing on the Profile page, so the fields
  // are also matched by partial accessible name, placeholder, input type and input name.
  const email = page
    .getByRole('textbox', { name: /e-?mail/i })
    .or(page.getByPlaceholder(/e-?mail/i))
    .or(page.locator('input[type="email"], input[name*="email" i]'))
    .first();
  const mobile = page
    .getByRole('textbox', { name: /mobile/i })
    .or(page.getByPlaceholder(/mobile/i))
    .or(page.locator('input[type="tel"], input[name*="mobile" i], input[name*="phone" i]'))
    .first();
  const emailError = page.getByText('Must contain a valid email address');
  const mobileError = page.getByText('Mobile number is not valid');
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
