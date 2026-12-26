import { test, expect } from '@playwright/test';

test('member can reply to an entry', async ({ page }) => {
  const firstReply = 'Thanks for today';
  const secondReply = 'See you Friday';

  await test.step('enter as Heath93', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByLabel('Passcode').press('Enter');
    await expect(page.getByText('Move money', { exact: true })).toBeVisible();
  });

  await test.step('send 25 to Kristian Bradtke for Lunch', async () => {
    await page.getByText('Move money', { exact: true }).click();
    await page.getByText('Kristian Bradtke').click();
    await page.getByLabel('How much').fill('25');
    await page.getByLabel('What is it for').fill('Lunch');
    await page.getByRole('button', { name: 'Send now' }).click();
  });

  await test.step('open the Lunch entry under Just me', async () => {
    await page.getByText('Back to activity', { exact: true }).click();
    await page.getByText('Just me', { exact: true }).click();
    await page.getByText('Lunch', { exact: true }).first().click();
    await expect(page.getByRole('textbox', { name: 'Add a reply' })).toBeVisible();
    await expect(page.getByText('Lunch', { exact: true })).toBeVisible();
  });

  await test.step('add two replies with the Enter key', async () => {
    const replyBox = page.getByRole('textbox', { name: 'Add a reply' });

    await replyBox.fill(firstReply);
    await replyBox.press('Enter');
    await expect(page.getByText(firstReply, { exact: true })).toBeVisible();
    await expect(replyBox).toHaveValue('');

    await replyBox.fill(secondReply);
    await replyBox.press('Enter');
    await expect(page.getByText(secondReply, { exact: true })).toBeVisible();
    await expect(replyBox).toHaveValue('');
  });

  await test.step('both replies are shown in order', async () => {
    const replies = page.getByText(new RegExp(`^(${firstReply}|${secondReply})$`));

    await expect(replies).toHaveText([firstReply, secondReply]);
  });
});
