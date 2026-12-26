import { test, expect } from '@playwright/test';

test('member is told when someone replies to a payment they are part of', async ({ page }) => {
  const main = page.getByRole('main');

  const enter = async (memberName: string) => {
    await page.getByRole('textbox', { name: 'Member name' }).fill(memberName);
    await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter', exact: true }).click();
    await expect(page.getByRole('heading', { name: `@${memberName}`, exact: true })).toBeVisible();
  };

  await test.step('enter as Heath93', async () => {
    await page.goto('/welcome');
    await enter('Heath93');
  });

  await test.step('send $25 to Kristian Bradtke for Lunch', async () => {
    await page.getByRole('link', { name: 'Move money', exact: true }).click();
    await main.getByRole('listitem').filter({ hasText: 'Kristian Bradtke' }).click();
    await main.getByRole('textbox', { name: 'How much' }).fill('25');
    await main.getByRole('textbox', { name: 'What is it for' }).fill('Lunch');
    await main.getByRole('button', { name: 'Send now' }).click();
    await expect(main.getByRole('heading', { name: 'Sent $25.00 for Lunch' })).toBeVisible();
  });

  await test.step('reply to the Lunch entry', async () => {
    await main.getByRole('link', { name: 'Back to activity' }).click();
    await page.getByRole('tab', { name: 'Just me' }).click();
    await expect(page.getByRole('tab', { name: 'Just me' })).toHaveAttribute('aria-selected', 'true');

    await main
      .getByRole('listitem')
      .filter({ has: page.getByText('Lunch', { exact: true }) })
      .getByText('Lunch', { exact: true })
      .click();
    await expect(main.getByRole('heading', { name: 'Entry' })).toBeVisible();

    const replyBox = main.getByRole('textbox', { name: 'Add a reply' });
    await replyBox.fill('Enjoy');
    await replyBox.press('Enter');
    await expect(main.getByText('Enjoy', { exact: true })).toBeVisible();
  });

  await test.step('leave and enter as Arvilla_Hegmann', async () => {
    await page.getByRole('button', { name: 'Leave' }).click();
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await enter('Arvilla_Hegmann');
  });

  await test.step('the newest alert reports the reply', async () => {
    await page.getByRole('link', { name: 'Alerts', exact: true }).click();
    await expect(page).toHaveURL(/\/alerts$/);
    await expect(main.getByRole('listitem').first()).toContainText('Ted Parisian replied to an entry.');
  });
});
