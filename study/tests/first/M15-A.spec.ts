import { test, expect, type Page } from '@playwright/test';

const PASSCODE = 's3cret';

// Matches a control by its visible name, whether it is a link, button or tab.
const control = (page: Page, name: string) =>
  page
    .getByRole('link', { name })
    .or(page.getByRole('button', { name }))
    .or(page.getByRole('tab', { name }));

async function enter(page: Page, memberName: string) {
  await page.getByLabel('Member name').fill(memberName);
  await page.getByLabel('Passcode').fill(PASSCODE);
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
    await page.getByLabel('How much').fill('25');
    await page.getByLabel('What is it for').fill('Lunch');
    await page.getByRole('button', { name: 'Send now' }).click();
    await expect(control(page, 'Back to activity')).toBeVisible();
  });

  await test.step('Heath93 replies to the Lunch entry', async () => {
    await control(page, 'Back to activity').click();
    await control(page, 'Just me').click();
    await page.getByText('Lunch', { exact: true }).click();

    const replyField = page.getByLabel('Add a reply').or(page.getByPlaceholder('Add a reply'));
    await replyField.fill('Enjoy');
    await replyField.press('Enter');

    await expect(page.getByText('Enjoy', { exact: true })).toBeVisible();
  });

  await test.step('Heath93 leaves and Arvilla_Hegmann enters', async () => {
    await control(page, 'Leave').click();
    await expect(page.getByLabel('Member name')).toBeVisible();
    await enter(page, 'Arvilla_Hegmann');
  });

  await test.step('The newest alert reports the reply', async () => {
    await control(page, 'Alerts').click();

    const newestAlert = page.getByRole('main').getByRole('listitem').first();
    await expect(newestAlert).toContainText('Ted Parisian replied to an entry.');
  });
});
