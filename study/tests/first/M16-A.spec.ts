import { test, expect, type Page } from '@playwright/test';

const PASSCODE = 's3cret';
const RECIPIENT_MEMBER = 'Arvilla_Hegmann';
const SENDER_MEMBER = 'Heath93';

const control = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name }).or(page.getByRole('link', { name }));

const alertsControl = (page: Page) =>
  page
    .getByRole('banner')
    .getByRole('link', { name: /alerts/i })
    .or(page.getByRole('banner').getByRole('button', { name: /alerts/i }));

async function enter(page: Page, memberName: string): Promise<void> {
  await page.getByLabel('Member name').fill(memberName);
  await page.getByLabel('Passcode').fill(PASSCODE);
  await page.getByRole('button', { name: 'Enter', exact: true }).click();
  await expect(control(page, 'Leave')).toBeVisible();
}

async function leave(page: Page): Promise<void> {
  await control(page, 'Leave').click();
  await expect(page.getByLabel('Member name')).toBeVisible();
}

test('member is alerted when a payment arrives', async ({ page }) => {
  await test.step('recipient starts with 8 alerts', async () => {
    await page.goto('/');
    await enter(page, RECIPIENT_MEMBER);
    await expect(alertsControl(page)).toContainText(/(?<!\d)8(?!\d)/);
    await leave(page);
  });

  await test.step('another member sends money to the recipient', async () => {
    await enter(page, SENDER_MEMBER);
    await control(page, 'Move money').click();
    await page.getByRole('main').getByText('Kristian Bradtke').click();
    await page.getByLabel('How much').fill('25');
    await page.getByLabel('What is it for').fill('Lunch');

    // Wait for the payment to be saved before leaving, so it is not cut off
    const paymentSaved = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.ok(),
    );
    await page.getByRole('button', { name: 'Send now' }).click();
    await paymentSaved;

    await leave(page);
  });

  await test.step('recipient sees the new alert', async () => {
    await enter(page, RECIPIENT_MEMBER);
    await expect(alertsControl(page)).toContainText(/(?<!\d)9(?!\d)/);

    await alertsControl(page).click();
    await expect(page.getByRole('main').getByRole('listitem').first()).toContainText(
      'Kristian Bradtke received money.',
    );
  });
});
