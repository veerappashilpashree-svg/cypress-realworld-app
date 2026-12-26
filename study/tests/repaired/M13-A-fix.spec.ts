import { test, expect } from '@playwright/test';

test('a member can cheer an entry only once', async ({ page }) => {
  await test.step('Enter as Heath93', async () => {
    await page.goto('/');
    await page.getByLabel(/member name/i).fill('Heath93');
    await page.getByLabel(/passcode/i).fill('s3cret');
    await page.getByRole('button', { name: /enter|sign in|log in/i }).click();
  });

  await test.step('Send 25 to Kristian Bradtke for Lunch', async () => {
    await page
      .getByRole('link', { name: 'Move money' })
      .or(page.getByRole('button', { name: 'Move money' }))
      .click();
    await page.getByText('Kristian Bradtke').click();

    // The field's name may be a label or only a placeholder
    const amount = page.getByLabel('How much').or(page.getByPlaceholder('How much'));
    const note = page
      .getByLabel('What is it for')
      .or(page.getByPlaceholder('What is it for'));

    await amount.fill('25');
    await note.fill('Lunch');
    await page.getByRole('button', { name: 'Send now' }).click();
  });

  await test.step('Open the Lunch entry, which has no cheers', async () => {
    await page
      .getByRole('button', { name: 'Back to activity' })
      .or(page.getByRole('link', { name: 'Back to activity' }))
      .click();
    await page
      .getByRole('tab', { name: 'Just me' })
      .or(page.getByRole('link', { name: 'Just me' }))
      .or(page.getByRole('button', { name: 'Just me' }))
      .click();
    await page.getByText('Lunch', { exact: true }).click();

    await expect(page.getByText('Lunch', { exact: true })).toBeVisible();
    await expect(page.getByText(/\b0 cheers\b/i)).toBeVisible();
  });

  const thumbsUp = page.getByRole('button', { name: /thumbs.?up|cheer|like|👍/i });

  await test.step('Cheer the entry', async () => {
    await expect(thumbsUp).toBeEnabled();
    await thumbsUp.click();
    await expect(page.getByText(/\b1 cheer\b/i)).toBeVisible();
  });

  await test.step('The entry cannot be cheered again', async () => {
    await expect(thumbsUp).toBeDisabled();
    await expect(page.getByText(/\b1 cheer\b/i)).toBeVisible();
  });
});
