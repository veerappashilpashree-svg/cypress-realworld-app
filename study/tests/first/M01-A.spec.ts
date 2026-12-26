import { test, expect } from '@playwright/test';

test('member sends money and sees it in their activity', async ({ page }) => {
  const funds = (amount: string) => page.getByText(amount, { exact: true });

  // Controls such as "Move money" or "Just me" may be a button, link or tab
  const control = (name: string | RegExp) =>
    page
      .getByRole('button', { name })
      .or(page.getByRole('link', { name }))
      .or(page.getByRole('tab', { name }));

  await test.step('enter as Heath93 and see the available funds', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: /^(enter|sign in|log in)$/i }).click();

    await expect(funds('$1,509.53')).toBeVisible();
  });

  await test.step('send $25 to Kristian Bradtke for lunch', async () => {
    await control('Move money').click();
    await page.getByText('Kristian Bradtke').click();
    await page.getByLabel('How much').fill('25');
    await page.getByLabel('What is it for').fill('Lunch');
    await page.getByRole('button', { name: 'Send now' }).click();
  });

  await test.step('see the confirmation and the reduced funds', async () => {
    await expect(page.getByText('Sent $25.00 for Lunch')).toBeVisible();
    await expect(funds('$1,484.53')).toBeVisible();
  });

  await test.step('find the payment as the newest entry under "Just me"', async () => {
    await control('Back to activity').click();
    await control('Just me').click();

    // Take the first entry without filtering by text, so that order is checked too
    const newest = page.getByRole('main').getByRole('listitem').first();

    await expect(newest).toContainText('Ted Parisian sent money to Kristian Bradtke');
    await expect(newest).toContainText('Lunch');
    // Accept either a hyphen or a typographic minus sign
    await expect(newest).toContainText(/[-−]\$25\.00/);
  });
});
