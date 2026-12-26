import { test, expect, type Page } from '@playwright/test';

async function enter(page: Page, memberName: string, passcode: string) {
  await page.getByRole('textbox', { name: 'Member name' }).fill(memberName);
  await page.getByRole('textbox', { name: 'Passcode' }).fill(passcode);
  await page.getByRole('button', { name: 'Enter' }).click();
  await expect(page.getByRole('heading', { name: `@${memberName}`, exact: true })).toBeVisible();
}

test('a member can turn down a request', async ({ page }) => {
  const main = page.getByRole('main');
  const requestTitle = 'Ted Parisian asked Kristian Bradtke';

  await test.step('enter as Heath93', async () => {
    await page.goto('/welcome');
    await enter(page, 'Heath93', 's3cret');
  });

  await test.step('ask Kristian Bradtke for $40 for Tickets', async () => {
    await page.getByRole('link', { name: 'Move money' }).click();
    await main.getByRole('listitem').filter({ hasText: 'Kristian Bradtke' }).click();
    await expect(main.getByRole('heading', { name: 'Kristian Bradtke' })).toBeVisible();

    await main.getByRole('textbox', { name: 'How much' }).fill('40');
    await main.getByRole('textbox', { name: 'What is it for' }).fill('Tickets');
    await main.getByRole('button', { name: 'Ask for it' }).click();

    await expect(main.getByRole('heading', { name: 'Asked for $40.00 for Tickets' })).toBeVisible();
  });

  await test.step('leave and enter as Arvilla_Hegmann', async () => {
    await page.getByRole('button', { name: 'Leave' }).click();
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await enter(page, 'Arvilla_Hegmann', 's3cret');
  });

  await test.step('open the request from "Just me"', async () => {
    const justMe = page.getByRole('tab', { name: 'Just me' });
    await justMe.click();
    await expect(justMe).toHaveAttribute('aria-selected', 'true');

    const entry = main
      .getByRole('listitem')
      .filter({ has: page.getByText('Tickets', { exact: true }) });
    await expect(entry).toContainText(requestTitle);
    await entry.click();

    await expect(page).toHaveURL(/\/entry\//);
    await expect(main.getByRole('heading', { name: 'Entry' })).toBeVisible();
    await expect(main.getByText(requestTitle, { exact: true })).toBeVisible();
    await expect(main.getByText('Tickets', { exact: true })).toBeVisible();
    await expect(main.getByRole('button', { name: 'Approve' })).toBeVisible();
    await expect(main.getByRole('button', { name: 'Turn down' })).toBeVisible();
  });

  await test.step('turn down the request', async () => {
    await main.getByRole('button', { name: 'Turn down' }).click();

    await expect(main.getByRole('button', { name: 'Approve' })).toHaveCount(0);
    await expect(main.getByRole('button', { name: 'Turn down' })).toHaveCount(0);
    await expect(main.getByText(requestTitle, { exact: true })).toBeVisible();
  });
});
