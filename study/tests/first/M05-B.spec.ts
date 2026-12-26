import { test, expect } from '@playwright/test';

test('a member can search for a person and pay them', async ({ page }) => {
  // 1. Enter as Heath93
  await page.goto('/welcome');
  await page.getByLabel('Member name').fill('Heath93');
  await page.getByLabel('Passcode').fill('s3cret');
  await page.getByRole('button', { name: 'Enter', exact: true }).click();
  await expect(page.getByRole('heading', { name: '@Heath93' })).toBeVisible();

  // 2. Choose "Move money": four people are listed
  await page.getByRole('link', { name: 'Move money', exact: true }).click();
  const people = page.getByRole('main').getByRole('listitem');
  const kristian = people.filter({ hasText: 'Kristian Bradtke' });
  const ruthie = people.filter({ hasText: 'Ruthie Prosacco' });
  await expect(people).toHaveCount(4);
  await expect(kristian).toBeVisible();
  await expect(ruthie).toBeVisible();

  // 3. Search for Ruthie
  await page.getByRole('textbox', { name: 'Find a person' }).fill('Ruthie');
  await expect(kristian).toHaveCount(0);
  await expect(ruthie).toBeVisible();

  // 4. Pick Ruthie and send money
  await ruthie.click();
  await expect(page.getByRole('heading', { name: 'Ruthie Prosacco', level: 2 })).toBeVisible();
  await page.getByRole('textbox', { name: 'How much' }).fill('12');
  await page.getByRole('textbox', { name: 'What is it for' }).fill('Books');
  await page.getByRole('button', { name: 'Send now', exact: true }).click();

  // 5. Confirmation and updated available funds
  await expect(page.getByText('Sent $12.00 for Books')).toBeVisible();
  await expect(page.getByRole('heading', { name: '$1,497.53', exact: true })).toBeVisible();
});
