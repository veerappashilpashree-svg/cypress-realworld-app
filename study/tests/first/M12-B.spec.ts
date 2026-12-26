import { test, expect } from '@playwright/test';

test('a member can reply to an entry', async ({ page }) => {
  const main = page.getByRole('main');

  await test.step('enter as Heath93', async () => {
    await page.goto('/welcome');
    await page.getByRole('textbox', { name: 'Member name' }).fill('Heath93');
    await page.getByRole('textbox', { name: 'Passcode' }).fill('s3cret');
    await page.getByRole('button', { name: 'Enter', exact: true }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: '@Heath93' })).toBeVisible();
  });

  await test.step('send $25 to Kristian Bradtke for Lunch', async () => {
    await page.getByRole('link', { name: 'Move money', exact: true }).click();
    await main.getByRole('listitem').filter({ hasText: 'Kristian Bradtke' }).click();
    await expect(main.getByRole('heading', { name: 'Kristian Bradtke' })).toBeVisible();

    await main.getByRole('textbox', { name: 'How much' }).fill('25');
    await main.getByRole('textbox', { name: 'What is it for' }).fill('Lunch');
    await main.getByRole('button', { name: 'Send now' }).click();

    await expect(main.getByRole('heading', { name: 'Sent $25.00 for Lunch' })).toBeVisible();
  });

  await test.step('open the Lunch entry from Just me', async () => {
    await main.getByRole('link', { name: 'Back to activity' }).click();
    await expect(page).toHaveURL('/');

    const justMe = page.getByRole('tab', { name: 'Just me' });
    await justMe.click();
    await expect(justMe).toHaveAttribute('aria-selected', 'true');
    await expect(page).toHaveURL('/own');

    await main
      .getByRole('listitem')
      .getByRole('paragraph')
      .filter({ hasText: /^Lunch$/ })
      .click();

    await expect(page).toHaveURL(/\/entry\/.+/);
    await expect(main.getByRole('heading', { name: 'Entry' })).toBeVisible();
    await expect(main.getByText('Ted Parisian sent money to Kristian Bradtke')).toBeVisible();
    await expect(main.getByRole('paragraph').filter({ hasText: /^Lunch$/ })).toBeVisible();
  });

  await test.step('add two replies and check their order', async () => {
    const replyBox = main.getByRole('textbox', { name: 'Add a reply' });
    const firstReply = main.getByText('Thanks for today');
    const secondReply = main.getByText('See you Friday');

    await replyBox.fill('Thanks for today');
    await replyBox.press('Enter');
    await expect(firstReply).toBeVisible();

    await replyBox.fill('See you Friday');
    await replyBox.press('Enter');
    await expect(secondReply).toBeVisible();

    await expect(firstReply).toBeVisible();
    await expect(main).toHaveText(/Thanks for today[\s\S]*See you Friday/);
  });
});
