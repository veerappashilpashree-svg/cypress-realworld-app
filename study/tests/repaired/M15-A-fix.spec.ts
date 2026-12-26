import { test, expect, type Page } from '@playwright/test';

const PASSCODE = 's3cret';

// Matches a control by its visible name, whether it is a link, button or tab.
const control = (page: Page, name: string) =>
  page
    .getByRole('link', { name })
    .or(page.getByRole('button', { name }))
    .or(page.getByRole('tab', { name }));

// Matches a form field named by either its label or its placeholder.
const field = (page: Page, name: string) =>
  page.getByLabel(name).or(page.getByPlaceholder(name));

async function enter(page: Page, memberName: string) {
  await field(page, 'Member name').fill(memberName);
  await field(page, 'Passcode').fill(PASSCODE);
  await page.getByRole('button', { name: 'Enter' }).click();
  await expect(control(page, 'Leave')).toBeVisible();
}

test('a member is alerted when someone replies to a payment they are part of', async ({ page }) => {
  await test.step('Heath93 enters', async () => {
    await page.goto('/');
    await enter(page, 'Heath93');
  });

  await test.step('Heath93 sends 25 to Kristian Bradtke for Lunch', async () => {
    await control(page, 'Move money').click();
    await page.getByText('Kristian Bradtke').click();
    await field(page, 'How much').fill('25');
    await field(page, 'What is it for').fill('Lunch');
    await page.getByRole('button', { name: 'Send now' }).click();
    await expect(control(page, 'Back to activity')).toBeVisible();
  });

  await test.step('Heath93 replies to the Lunch entry', async () => {
    await control(page, 'Back to activity').click();
    await control(page, 'Just me').click();
    await page.getByText('Lunch', { exact: true }).click();

    const replyField = field(page, 'Add a reply');
    await replyField.fill('Enjoy');
    await replyField.press('Enter');

    await expect(page.getByText('Enjoy', { exact: true })).toBeVisible();
  });

  await test.step('Heath93 leaves and Arvilla_Hegmann enters', async () => {
    await control(page, 'Leave').click();
    await expect(field(page, 'Member name')).toBeVisible();
    await enter(page, 'Arvilla_Hegmann');
  });

  await test.step('The newest alert reports the reply', async () => {
    await control(page, 'Alerts').click();

    const newestAlert = page.getByRole('main').getByRole('listitem').first();
    await expect(newestAlert).toContainText('Ted Parisian replied to an entry.');
  });
});
