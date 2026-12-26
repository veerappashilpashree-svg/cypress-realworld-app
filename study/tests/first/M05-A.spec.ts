import { test, expect } from '@playwright/test';

test('member finds a person and pays them', async ({ page }) => {
  await test.step('enter with member name and passcode', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: /^(enter|sign in|log in)$/i }).click();
  });

  const people = page.getByRole('main').getByRole('listitem');
  const ruthie = people.filter({ hasText: 'Ruthie Prosacco' });
  const kristian = people.filter({ hasText: 'Kristian Bradtke' });

  await test.step('choose "Move money" and see four people', async () => {
    await page
      .getByRole('link', { name: 'Move money' })
      .or(page.getByRole('button', { name: 'Move money' }))
      .click();

    await expect(people).toHaveCount(4);
    await expect(ruthie).toBeVisible();
    await expect(kristian).toBeVisible();
  });

  await test.step('search for Ruthie', async () => {
    await page.getByLabel('Find a person').fill('Ruthie');

    await expect(kristian).toBeHidden();
    await expect(ruthie).toBeVisible();
  });

  await test.step('pay Ruthie Prosacco', async () => {
    await ruthie.getByText('Ruthie Prosacco').click();
    await page.getByLabel('How much').fill('12');
    await page.getByLabel('What is it for').fill('Books');
    await page.getByRole('button', { name: 'Send now' }).click();
  });

  await test.step('see confirmation and updated available funds', async () => {
    await expect(page.getByText('Sent $12.00 for Books')).toBeVisible();
    await expect(
      page.getByText(/available funds/i).locator('..'),
    ).toContainText('$1,497.53');
  });
});
