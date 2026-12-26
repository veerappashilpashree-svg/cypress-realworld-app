import { test, expect, type Page } from '@playwright/test';

async function sendMoney(page: Page, payee: string, amount: string, purpose: string) {
  // Pick the payee's control, not just any text showing their name (such as a history entry).
  // The name is matched partially because the control may also show other payee details.
  await page
    .getByRole('radio', { name: payee })
    .or(page.getByRole('button', { name: payee }))
    .or(page.getByRole('link', { name: payee }))
    .or(page.getByRole('option', { name: payee }))
    .click();
  await page.getByLabel('How much').fill(amount);
  await page.getByLabel('What is it for').fill(purpose);
  await page.getByRole('button', { name: 'Send now' }).click();
}

test('a member can make two payments in a row', async ({ page }) => {
  // The parent of the label holds both the label and the amount
  const availableFunds = page.getByText('Available funds').locator('..');

  await test.step('enter as Heath93', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();

    await expect(availableFunds).toContainText('$1,509.53');
  });

  await test.step('send the first payment to Kristian Bradtke', async () => {
    await page
      .getByRole('button', { name: 'Move money', exact: true })
      .or(page.getByRole('link', { name: 'Move money', exact: true }))
      .click();
    await sendMoney(page, 'Kristian Bradtke', '10', 'Coffee');

    await expect(availableFunds).toContainText('$1,499.53');
  });

  await test.step('send the second payment to Darrel Ortiz', async () => {
    await page
      .getByRole('button', { name: 'Move more money' })
      .or(page.getByRole('link', { name: 'Move more money' }))
      .click();
    await sendMoney(page, 'Darrel Ortiz', '15', 'Taxi');

    await expect(page.getByText('Sent $15.00 for Taxi')).toBeVisible();
    await expect(availableFunds).toContainText('$1,484.53');
  });
});
