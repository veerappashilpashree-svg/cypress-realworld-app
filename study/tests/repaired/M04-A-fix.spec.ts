import { test, expect, type Page } from '@playwright/test';

// Matches a navigation control whether it is rendered as a button, link or tab.
const control = (page: Page, name: string) =>
  page
    .getByRole('button', { name, exact: true })
    .or(page.getByRole('link', { name, exact: true }))
    .or(page.getByRole('tab', { name, exact: true }));

// Matches a form field named by a label, an accessible name or a placeholder.
const field = (page: Page, name: string) =>
  page
    .getByLabel(name)
    .or(page.getByRole('textbox', { name }))
    .or(page.getByRole('spinbutton', { name }))
    .or(page.getByPlaceholder(name));

// Picks a person whether the picker is a dropdown, a searchable combobox or a list of choices.
async function pickPerson(page: Page, name: string) {
  const pattern = new RegExp(name);
  const choice = page
    .getByRole('radio', { name: pattern })
    .or(page.getByRole('button', { name: pattern }))
    .or(page.getByRole('link', { name: pattern }))
    .or(page.getByRole('option', { name: pattern }));
  const combobox = page.getByRole('combobox').first();

  // Wait for the picker itself, so that matching text elsewhere is not clicked.
  await expect(combobox.or(choice).first()).toBeVisible();

  if (await combobox.isVisible()) {
    const tag = await combobox.evaluate((element) => element.tagName);
    if (tag === 'SELECT') {
      const option = combobox.locator('option').filter({ hasText: name });
      const value = await option.evaluate((element: HTMLOptionElement) => element.value);
      await combobox.selectOption(value);
    } else {
      await combobox.click();
      if (await combobox.isEditable()) await combobox.fill(name);
      await page.getByRole('option', { name: pattern }).click();
    }
  } else {
    await choice.first().click();
  }
}

async function enter(page: Page, memberName: string, passcode: string) {
  await page.getByLabel(/member name/i).fill(memberName);
  await page.getByLabel(/passcode/i).fill(passcode);
  await page.getByRole('button', { name: /enter/i }).click();
  await expect(control(page, 'Move money')).toBeVisible();
}

test('a member can turn down a request', async ({ page }) => {
  await test.step('Heath93 enters', async () => {
    await page.goto('/');
    await enter(page, 'Heath93', 's3cret');
  });

  await test.step('Heath93 asks Kristian Bradtke for money', async () => {
    await control(page, 'Move money').click();
    await pickPerson(page, 'Kristian Bradtke');
    await field(page, 'How much').fill('40');
    await field(page, 'What is it for').fill('Tickets');

    // Wait for the request to be saved before leaving.
    const saved = page.waitForResponse((response) => response.request().method() === 'POST');
    await page.getByRole('button', { name: 'Ask for it', exact: true }).click();
    expect((await saved).status()).toBeLessThan(400);
  });

  await test.step('Heath93 leaves and Arvilla_Hegmann enters', async () => {
    await control(page, 'Leave').click();
    await expect(page.getByLabel(/member name/i)).toBeVisible();
    await enter(page, 'Arvilla_Hegmann', 's3cret');
  });

  const approve = page.getByRole('button', { name: 'Approve', exact: true });
  const turnDown = page.getByRole('button', { name: 'Turn down', exact: true });
  const entry = page.getByRole('main');

  await test.step('the request offers Approve and Turn down', async () => {
    await control(page, 'Just me').click();
    await page.getByRole('listitem').filter({ hasText: 'Tickets' }).click();

    await expect(entry).toContainText('Tickets');
    await expect(entry).toContainText('Ted Parisian asked Kristian Bradtke');
    await expect(approve).toBeVisible();
    await expect(turnDown).toBeVisible();
  });

  await test.step('turning down removes both buttons and keeps the entry wording', async () => {
    await turnDown.click();

    await expect(approve).toBeHidden();
    await expect(turnDown).toBeHidden();
    await expect(entry).toContainText('Tickets');
    await expect(entry).toContainText('Ted Parisian asked Kristian Bradtke');
  });
});
