import { test, expect } from '@playwright/test';

test('member can ask someone for money', async ({ page }) => {
  const availableFunds = page.getByText('$1,509.53');

  await test.step('enter as Heath93', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: /enter/i }).click();

    await expect(availableFunds).toBeVisible();
  });

  await test.step('ask Kristian Bradtke for $40', async () => {
    await page
      .getByRole('link', { name: 'Move money' })
      .or(page.getByRole('button', { name: 'Move money' }))
      .click();
    await page.getByText('Kristian Bradtke').click();

    // The fields may be named by a placeholder rather than a label
    const amount = page.getByLabel('How much').or(page.getByPlaceholder('How much'));
    const note = page.getByLabel('What is it for').or(page.getByPlaceholder('What is it for'));
    await amount.fill('40');
    await note.fill('Tickets');
    await page.getByRole('button', { name: 'Ask for it' }).click();
  });

  await test.step('see confirmation with unchanged funds', async () => {
    await expect(page.getByText('Asked for $40.00 for Tickets')).toBeVisible();
    await expect(availableFunds).toBeVisible();
  });

  await test.step('see the request as the newest entry under Just me', async () => {
    await page
      .getByRole('button', { name: 'Back to activity' })
      .or(page.getByRole('link', { name: 'Back to activity' }))
      .click();
    await page
      .getByRole('tab', { name: 'Just me' })
      .or(page.getByRole('link', { name: 'Just me' }))
      .or(page.getByRole('button', { name: 'Just me' }))
      .click();

    const newestEntry = page.getByRole('main').getByRole('listitem').first();
    await expect(newestEntry).toContainText('Ted Parisian asked Kristian Bradtke');
    await expect(newestEntry).toContainText('Tickets');
    await expect(newestEntry).toContainText('+$40.00');
    await expect(availableFunds).toBeVisible();
  });
});
