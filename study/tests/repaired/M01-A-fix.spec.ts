import { test, expect, type Locator } from '@playwright/test';

test('member sends money and sees it in their activity', async ({ page }) => {
  const funds = (amount: string) => page.getByText(amount, { exact: true });

  // Controls such as "Move money" or "Just me" may be a button, link or tab
  const control = (name: string | RegExp) =>
    page
      .getByRole('button', { name })
      .or(page.getByRole('link', { name }))
      .or(page.getByRole('tab', { name }));

  // A field may be named by its label or only by its placeholder
  const field = (name: string) => page.getByLabel(name).or(page.getByPlaceholder(name));

  // The payment form may be split into steps: move on only if the target is not shown yet
  const advanceTo = async (target: Locator) => {
    const next = page.getByRole('button', { name: /^(next|continue|review)\b/i });

    await expect(target.or(next).filter({ visible: true }).first()).toBeVisible();
    if (!(await target.isVisible())) {
      await next.click();
    }
    await expect(target).toBeVisible();
  };

  await test.step('enter as Heath93 and see the available funds', async () => {
    await page.goto('/');
    await page.getByLabel('Member name').fill('Heath93');
    await page.getByLabel('Passcode').fill('s3cret');
    await page.getByRole('button', { name: /^(enter|sign in|log in)$/i }).click();

    await expect(funds('$1,509.53')).toBeVisible();
  });

  await test.step('send $25 to Kristian Bradtke for lunch', async () => {
    await control('Move money').click();
    await page.getByText('Kristian Bradtke').click();

    await advanceTo(field('How much'));
    await field('How much').fill('25');

    await advanceTo(field('What is it for'));
    await field('What is it for').fill('Lunch');

    const send = page.getByRole('button', { name: 'Send now' });
    await advanceTo(send);
    await send.click();
  });

  await test.step('see the confirmation and the reduced funds', async () => {
    await expect(page.getByText('Sent $25.00 for Lunch')).toBeVisible();
    await expect(funds('$1,484.53')).toBeVisible();
  });

  await test.step('find the payment as the newest entry under "Just me"', async () => {
    await control('Back to activity').click();
    await control('Just me').click();

    // Take the first entry without filtering by text, so that order is checked too
    const newest = page.getByRole('main').getByRole('listitem').first();

    await expect(newest).toContainText('Ted Parisian sent money to Kristian Bradtke');
    await expect(newest).toContainText('Lunch');
    // Accept either a hyphen or a typographic minus sign
    await expect(newest).toContainText(/[-−]\$25\.00/);
  });
});
