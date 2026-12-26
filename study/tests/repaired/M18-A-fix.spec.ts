import { test, expect } from '@playwright/test';

test('a new member is told when the passcodes do not match', async ({ page }) => {
  await page.goto('/join');

  // Match the start of the label, so that extra text such as "*" or "(required)"
  // is tolerated. Fall back to the placeholder for fields without a label.
  const field = (name: string) => {
    const pattern = new RegExp(`^\\s*${name}`, 'i');
    return page.getByLabel(pattern).or(page.getByPlaceholder(pattern));
  };

  const passcode = field('Passcode');
  const repeatPasscode = field('Repeat passcode');
  const mismatchMessage = page.getByText('Passcodes do not match');
  const joinButton = page.getByRole('button', { name: 'Join', exact: true });

  await test.step('fill in the details with different passcodes', async () => {
    await field('Given name').fill('Nia');
    await field('Family name').fill('Okoro');
    await field('Member name').fill('niaok');
    await passcode.fill('harbour9');
    await repeatPasscode.fill('harbour8');
    await repeatPasscode.blur();
  });

  await test.step('the mismatch is pointed out and joining is blocked', async () => {
    await expect(mismatchMessage).toBeVisible();
    await expect(joinButton).toBeVisible();
    await expect(joinButton).toBeDisabled();
  });

  await test.step('correcting the repeated passcode allows joining', async () => {
    await repeatPasscode.fill('harbour9');
    await repeatPasscode.blur();

    await expect(mismatchMessage).toBeHidden();
    await expect(joinButton).toBeEnabled();
  });
});
