import { test, expect, type Page } from '@playwright/test';

async function enter(page: Page, memberName: string, passcode: string) {
  await page.getByRole('textbox', { name: 'Member name' }).fill(memberName);
  await page.getByLabel('Passcode').fill(passcode);
  await page.getByRole('button', { name: 'Enter' }).click();
  await expect(page.getByRole('heading', { name: `@${memberName}` })).toBeVisible();
}

test('a member can approve a request', async ({ page }) => {
  await test.step('Heath93 enters', async () => {
    await page.goto('/welcome');
    await enter(page, 'Heath93', 's3cret');
  });

  await test.step('Heath93 asks Kristian Bradtke for money', async () => {
    await page.getByRole('link', { name: 'Move money' }).click();
    await page.getByRole('listitem').filter({ hasText: 'Kristian Bradtke' }).click();
    await expect(page.getByRole('heading', { name: 'Kristian Bradtke' })).toBeVisible();

    await page.getByRole('textbox', { name: 'How much' }).fill('40');
    await page.getByRole('textbox', { name: 'What is it for' }).fill('Tickets');
    await page.getByRole('button', { name: 'Ask for it' }).click();

    await expect(
      page.getByRole('heading', { name: 'Asked for $40.00 for Tickets' }),
    ).toBeVisible();
  });

  await test.step('Heath93 leaves and Arvilla_Hegmann enters', async () => {
    await page.getByRole('button', { name: 'Leave' }).click();
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await enter(page, 'Arvilla_Hegmann', 's3cret');
  });

  const approve = page.getByRole('button', { name: 'Approve' });
  const turnDown = page.getByRole('button', { name: 'Turn down' });
  const main = page.getByRole('main');

  await test.step('the request is open and can be answered', async () => {
    await page.getByRole('tab', { name: 'Just me' }).click();
    await expect(page.getByRole('tab', { name: 'Just me' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await page
      .getByRole('listitem')
      .filter({ has: page.getByText('Tickets', { exact: true }) })
      .click();

    await expect(page).toHaveURL(/\/entry\//);
    await expect(main.getByText('Ted Parisian asked Kristian Bradtke', { exact: true })).toBeVisible();
    await expect(main.getByText('Tickets', { exact: true })).toBeVisible();
    await expect(approve).toBeVisible();
    await expect(turnDown).toBeVisible();
  });

  await test.step('approving collects the money', async () => {
    await approve.click();

    await expect(
      main.getByText('Ted Parisian collected from Kristian Bradtke', { exact: true }),
    ).toBeVisible();
    await expect(approve).toHaveCount(0);
    await expect(turnDown).toHaveCount(0);
  });
});
