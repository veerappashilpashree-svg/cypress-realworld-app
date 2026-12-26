import { test, expect, type Page } from '@playwright/test';

const PASSCODE = 's3cret';

async function enter(page: Page, memberName: string) {
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Member name' }).fill(memberName);
  await page.getByRole('textbox', { name: 'Passcode' }).fill(PASSCODE);
  await page.getByRole('button', { name: 'Enter' }).click();
  await expect(page.getByRole('button', { name: 'Leave' })).toBeVisible();
}

async function leave(page: Page) {
  await page.getByRole('button', { name: 'Leave' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
}

test('money sent to a member is added to their available funds', async ({ page }) => {
  const funds = (amount: string) => page.getByRole('heading', { name: amount, exact: true });

  await test.step('recipient checks their starting funds', async () => {
    await page.goto('/welcome');
    await enter(page, 'Arvilla_Hegmann');
    await expect(funds('$930.26')).toBeVisible();
    await leave(page);
  });

  await test.step('another member sends money to the recipient', async () => {
    await enter(page, 'Heath93');
    await page.getByRole('link', { name: 'Move money' }).click();
    await page
      .getByRole('main')
      .getByRole('listitem')
      .filter({ hasText: 'Kristian Bradtke' })
      .click();
    await page.getByRole('textbox', { name: 'How much' }).fill('30');
    await page.getByRole('textbox', { name: 'What is it for' }).fill('Rent share');
    await page.getByRole('button', { name: 'Send now' }).click();
    await expect(page.getByRole('heading', { name: 'Sent $30.00 for Rent share' })).toBeVisible();
    await leave(page);
  });

  await test.step('recipient has the money and sees it in their activity', async () => {
    await enter(page, 'Arvilla_Hegmann');
    await expect(funds('$960.26')).toBeVisible();

    const justMe = page.getByRole('tab', { name: 'Just me' });
    await justMe.click();
    await expect(justMe).toHaveAttribute('aria-selected', 'true');

    const newestEntry = page.getByRole('main').getByRole('listitem').first();
    await expect(newestEntry).toContainText('Ted Parisian sent money to Kristian Bradtke');
    await expect(newestEntry.getByText('Rent share', { exact: true })).toBeVisible();
  });
});
