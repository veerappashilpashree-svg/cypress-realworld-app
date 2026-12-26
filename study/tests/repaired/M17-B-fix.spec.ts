import { test, expect } from '@playwright/test';

test('a new member can join, link a bank and get set up', async ({ page }) => {
  const member = {
    givenName: 'Nia',
    familyName: 'Okoro',
    memberName: 'niaok',
    passcode: 'harbour9',
  };

  await test.step('join as a new member', async () => {
    await page.goto('/join');

    await page.getByRole('textbox', { name: 'Given name' }).fill(member.givenName);
    await page.getByRole('textbox', { name: 'Family name' }).fill(member.familyName);
    await page.getByRole('textbox', { name: 'Member name' }).fill(member.memberName);
    await page.getByRole('textbox', { name: 'Passcode', exact: true }).fill(member.passcode);
    await page.getByRole('textbox', { name: 'Repeat passcode', exact: true }).fill(member.passcode);
    await page.getByRole('button', { name: 'Join', exact: true }).click();
  });

  await test.step('enter from the Welcome back page', async () => {
    await expect(page).toHaveURL(/\/welcome(?:[?#]|$)/);
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();

    await page.getByRole('textbox', { name: 'Member name' }).fill(member.memberName);
    await page.getByRole('textbox', { name: 'Passcode', exact: true }).fill(member.passcode);
    await page.getByRole('button', { name: 'Enter', exact: true }).click();
  });

  // The window's accessible name changes at each step, so it is located by role only.
  const dialog = page.getByRole('dialog');

  await test.step('link a bank', async () => {
    await expect(dialog).toHaveAccessibleName('Getting started');
    await dialog.getByRole('button', { name: 'Next' }).click();

    await expect(dialog).toHaveAccessibleName('Link a bank');
    await dialog.getByRole('textbox', { name: 'Name of bank' }).fill('Harbour Bank');
    await dialog.getByRole('textbox', { name: 'Branch code' }).fill('987654321');
    await dialog.getByRole('textbox', { name: 'Your account code' }).fill('123456789');
    await dialog.getByRole('button', { name: 'Link bank' }).click();
  });

  await test.step('finish setup', async () => {
    await expect(dialog).toHaveAccessibleName('Finished');
    await expect(dialog.getByRole('heading', { name: 'Finished' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Done' }).click();
    await expect(dialog).toBeHidden();
  });

  await test.step('show the member name and available funds', async () => {
    await expect(page.getByText(/\bNia O\b/).filter({ visible: true }).first()).toBeVisible();
    // Matches exactly $0.00, not a negative amount or part of a larger one.
    await expect(
      page.getByText(/(?<![-−\d,])\$0\.00(?!\d)/).filter({ visible: true }).first(),
    ).toBeVisible();
  });
});
