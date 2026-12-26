import { test, expect, type Page } from '@playwright/test';

const PASSCODE = 's3cret';
const RECIPIENT_MEMBER = 'Arvilla_Hegmann';
const SENDER_MEMBER = 'Heath93';

const control = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name }).or(page.getByRole('link', { name }));

// The top bar is not necessarily exposed as a "banner" landmark, and the number
// may be part of the Alerts control or a separately labelled counter next to it
const alertCounter = (page: Page, count: number) => {
  const number = `(?<!\\d)${count}(?!\\d)`;
  const namedCount = new RegExp(`alerts?\\D*${number}|${number}\\D*alerts?`, 'i');

  return control(page, namedCount)
    .or(page.getByLabel(namedCount))
    .or(page.getByTitle(namedCount))
    .or(page.getByText(namedCount))
    .or(
      page
        .locator('[data-testid*="alert" i], [id*="alert" i], [class*="alert" i]')
        .filter({ hasText: new RegExp(`^\\s*${number}\\s*$`) }),
    )
    .filter({ visible: true })
    .first();
};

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
    await expect(alertCounter(page, 8)).toBeVisible();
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
    await expect(alertCounter(page, 9)).toBeVisible();

    await control(page, /alerts/i).filter({ visible: true }).first().click();
    await expect(page.getByRole('main').getByRole('listitem').first()).toContainText(
      'Kristian Bradtke received money.',
    );
  });
});
