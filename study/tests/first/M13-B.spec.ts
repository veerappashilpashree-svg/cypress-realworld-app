import { test, expect } from '@playwright/test';

test('a member can cheer an entry exactly once', async ({ page }) => {
  const main = page.getByRole('main');

  await test.step('enter as Heath93', async () => {
    await page.goto('/welcome');
    await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
    await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter' }).click();
    await expect(page.getByRole('heading', { name: '@Heath93' })).toBeVisible();
  });

  await test.step('send $25 to Kristian Bradtke for Lunch', async () => {
    await page.getByRole('link', { name: 'Move money', exact: true }).click();
    await main.getByRole('listitem').filter({ hasText: 'Kristian Bradtke' }).click();
    await expect(main.getByRole('heading', { name: 'Kristian Bradtke' })).toBeVisible();
    await main.getByRole('textbox', { name: 'How much' }).fill('25');
    await main.getByRole('textbox', { name: 'What is it for' }).fill('Lunch');
    await main.getByRole('button', { name: 'Send now' }).click();
    await expect(main.getByRole('heading', { name: 'Sent $25.00 for Lunch' })).toBeVisible();
  });

  await test.step('open the Lunch entry, which has 0 cheers', async () => {
    await main.getByRole('link', { name: 'Back to activity' }).click();
    const justMe = page.getByRole('tab', { name: 'Just me' });
    await justMe.click();
    await expect(justMe).toHaveAttribute('aria-selected', 'true');
    await main
      .getByRole('listitem')
      .filter({ has: page.getByText('Lunch', { exact: true }) })
      .click();

    await expect(page).toHaveURL(/\/entry\//);
    await expect(main.getByRole('heading', { name: 'Entry' })).toBeVisible();
    await expect(main.getByText('Ted Parisian sent money to Kristian Bradtke')).toBeVisible();
    await expect(main.getByText('Lunch', { exact: true })).toBeVisible();
    await expect(main).toMatchAriaSnapshot(String.raw`
      - text: /^-\$25\.00 0$/
      - button
    `);
  });

  await test.step('cheer the entry once', async () => {
    // The thumbs-up button has no accessible name; it is the only button in main.
    const thumbsUp = main.getByRole('button');
    await expect(thumbsUp).toBeEnabled();
    await thumbsUp.click();

    await expect(main).toMatchAriaSnapshot(String.raw`
      - text: /^-\$25\.00 1$/
      - button [disabled]
    `);
    await expect(thumbsUp).toBeDisabled();
  });
});
