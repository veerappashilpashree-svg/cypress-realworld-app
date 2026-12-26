import { test, expect } from '@playwright/test';

test('a new member can join, link a bank and see their account', async ({ page }) => {
  const member = {
    givenName: 'Nia',
    familyName: 'Okoro',
    memberName: 'niaok',
    passcode: 'harbour9',
  };

  // The passcode label can carry extra text (such as a required marker or hint),
  // so match on how it starts. This still excludes "Repeat passcode".
  const passcodeField = page.getByLabel(/^\s*Passcode/).and(page.locator('input'));

  await test.step('join as a new member', async () => {
    await page.goto('/join');
    await page.getByLabel('Given name').fill(member.givenName);
    await page.getByLabel('Family name').fill(member.familyName);
    await page.getByLabel('Member name').fill(member.memberName);
    await passcodeField.fill(member.passcode);
    await page.getByLabel('Repeat passcode').fill(member.passcode);
    await page.getByRole('button', { name: 'Join', exact: true }).click();
  });

  await test.step('enter from the "Welcome back" page', async () => {
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await page.getByLabel('Member name').fill(member.memberName);
    await passcodeField.fill(member.passcode);
    await passcodeField.press('Enter');
  });

  const dialog = page.getByRole('dialog');

  await test.step('link a bank in the "Getting started" window', async () => {
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Getting started');
    await dialog.getByRole('button', { name: 'Next', exact: true }).click();
    await dialog.getByLabel('Name of bank').fill('Harbour Bank');
    await dialog.getByLabel('Branch code').fill('987654321');
    await dialog.getByLabel('Your account code').fill('123456789');
    await dialog.getByRole('button', { name: 'Link bank', exact: true }).click();
  });

  await test.step('finish setup', async () => {
    await expect(dialog).toContainText('Finished');
    await dialog.getByRole('button', { name: 'Done', exact: true }).click();
    await expect(dialog).toBeHidden();
  });

  await test.step('see member name and available funds', async () => {
    await expect(page.getByText('Nia O', { exact: true })).toBeVisible();

    const availableFunds = page.getByText(/available funds/i).locator('..');
    await expect(availableFunds).toContainText(/(?<![-\d,])\$0\.00(?!\d)/);
  });
});
