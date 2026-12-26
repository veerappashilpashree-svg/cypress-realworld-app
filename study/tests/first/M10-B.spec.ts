import { test, expect } from '@playwright/test';

test('mistakes in profile details are pointed out and can be corrected', async ({ page }) => {
  await page.goto('/welcome');
  await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
  await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
  await page.getByRole('button', { name: 'Enter' }).click();
  await expect(page.getByRole('heading', { name: '@Heath93' })).toBeVisible();

  await page.getByRole('link', { name: 'Profile', exact: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole('heading', { name: 'Your details' })).toBeVisible();

  const email = page.getByRole('textbox', { name: 'Email address' });
  const mobile = page.getByRole('textbox', { name: 'Mobile' });
  const update = page.getByRole('button', { name: 'Update' });
  const emailError = page.getByText('Must contain a valid email address', { exact: true });
  const mobileError = page.getByText('Mobile number is not valid', { exact: true });

  // Wait for the saved details to load so they do not overwrite the new input
  await expect(email).not.toHaveValue('');
  await expect(mobile).not.toHaveValue('');

  await email.fill('ted.example');
  await mobile.fill('12');
  await mobile.press('Tab');

  await expect(emailError).toBeVisible();
  await expect(mobileError).toBeVisible();
  await expect(update).toBeDisabled();

  await email.fill('ted@example.com');
  await mobile.fill('398-225-9911');
  await mobile.press('Tab');

  await expect(emailError).toBeHidden();
  await expect(mobileError).toBeHidden();
  await expect(update).toBeEnabled();
});
