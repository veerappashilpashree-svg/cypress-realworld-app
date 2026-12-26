import { test, expect, type Page } from '@playwright/test';

const PASSCODE = 's3cret';

// Matches a navigation control whether it is rendered as a link, button or tab.
function control(page: Page, name: string) {
  return page
    .getByRole('link', { name })
    .or(page.getByRole('button', { name }))
    .or(page.getByRole('tab', { name }));
}

function field(page: Page, label: string) {
  return page.getByLabel(label).or(page.getByPlaceholder(label));
}

async function enter(page: Page, memberName: string) {
  await field(page, 'Member name').fill(memberName);
  await field(page, 'Passcode').fill(PASSCODE);
  await field(page, 'Passcode').press('Enter');
  await expect(control(page, 'Leave')).toBeVisible();
}

async function leave(page: Page) {
  await control(page, 'Leave').click();
  await expect(field(page, 'Member name')).toBeVisible();
}

test('money sent to a member is added to their funds', async ({ page }) => {
  await test.step('recipient enters and has the starting funds', async () => {
    await page.goto('/');
    await enter(page, 'Arvilla_Hegmann');
    await expect(page.getByText('$930.26', { exact: true })).toBeVisible();
  });

  await test.step('sender enters', async () => {
    await leave(page);
    await enter(page, 'Heath93');
  });

  await test.step('sender sends $30 to Kristian Bradtke', async () => {
    await control(page, 'Move money').click();
    await page.getByText('Kristian Bradtke').click();
    await field(page, 'How much').fill('30');
    await field(page, 'What is it for').fill('Rent share');

    const sendButton = page.getByRole('button', { name: 'Send now' });
    const paymentSaved = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.ok(),
    );
    await sendButton.click();
    await paymentSaved;
    await expect(sendButton).toBeHidden();
  });

  await test.step('recipient sees the increased funds', async () => {
    await leave(page);
    await enter(page, 'Arvilla_Hegmann');
    await expect(page.getByText('$960.26', { exact: true })).toBeVisible();
  });

  await test.step('newest personal entry shows the payment', async () => {
    await control(page, 'Just me').click();

    const newestEntry = page
      .getByRole('listitem')
      .filter({ hasText: /sent money to|requested money from/i })
      .first();

    await expect(newestEntry).toContainText('Ted Parisian sent money to Kristian Bradtke');
    await expect(newestEntry).toContainText('Rent share');
  });
});
