import { test, expect, type Page } from '@playwright/test';

// Matches a navigation control whether it is rendered as a button, link or tab.
const control = (page: Page, name: string) =>
  page
    .getByRole('button', { name, exact: true })
    .or(page.getByRole('link', { name, exact: true }))
    .or(page.getByRole('tab', { name, exact: true }));

async function enter(page: Page, memberName: string, passcode: string) {
  await page.getByLabel(/member name/i).fill(memberName);
  await page.getByLabel(/passcode/i).fill(passcode);
  await page.getByRole('button', { name: /enter/i }).click();
  await expect(control(page, 'Move money')).toBeVisible();
}

test('a member can turn down a request', async ({ page }) => {
  await test.step('Heath93 enters', async () => {
    await page.goto('/');
    await enter(page, 'Heath93', 's3cret');
  });

  await test.step('Heath93 asks Kristian Bradtke for money', async () => {
    await control(page, 'Move money').click();
    await page.getByText('Kristian Bradtke', { exact: true }).click();
    await page.getByLabel('How much').fill('40');
    await page.getByLabel('What is it for').fill('Tickets');

    // Wait for the request to be saved before leaving.
    const saved = page.waitForResponse((response) => response.request().method() === 'POST');
    await page.getByRole('button', { name: 'Ask for it', exact: true }).click();
    expect((await saved).ok()).toBeTruthy();
  });

  await test.step('Heath93 leaves and Arvilla_Hegmann enters', async () => {
    await control(page, 'Leave').click();
    await expect(page.getByLabel(/member name/i)).toBeVisible();
    await enter(page, 'Arvilla_Hegmann', 's3cret');
  });

  const approve = page.getByRole('button', { name: 'Approve', exact: true });
  const turnDown = page.getByRole('button', { name: 'Turn down', exact: true });
  const entry = page.getByRole('main');

  await test.step('the request offers Approve and Turn down', async () => {
    await control(page, 'Just me').click();
    await page.getByRole('listitem').filter({ hasText: 'Tickets' }).click();

    await expect(entry).toContainText('Tickets');
    await expect(entry).toContainText('Ted Parisian asked Kristian Bradtke');
    await expect(approve).toBeVisible();
    await expect(turnDown).toBeVisible();
  });

  await test.step('turning down removes both buttons and keeps the entry wording', async () => {
    await turnDown.click();

    await expect(approve).toBeHidden();
    await expect(turnDown).toBeHidden();
    await expect(entry).toContainText('Tickets');
    await expect(entry).toContainText('Ted Parisian asked Kristian Bradtke');
  });
});
