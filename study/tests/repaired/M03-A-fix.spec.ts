import { test, expect, type Page } from '@playwright/test';

const PASSCODE = 's3cret';
const REQUESTER = 'Heath93';
const APPROVER = 'Arvilla_Hegmann';
const NOTE = 'Tickets';

async function enter(page: Page, memberName: string): Promise<void> {
  await page.getByLabel('Member name').fill(memberName);
  await page.getByLabel('Passcode').fill(PASSCODE);
  await page.getByRole('button', { name: /^(enter|come in)$/i }).click();
  await expect(page.getByRole('button', { name: 'Leave', exact: true })).toBeVisible();
}

function control(page: Page, name: string) {
  return page
    .getByRole('link', { name, exact: true })
    .or(page.getByRole('button', { name, exact: true }))
    .or(page.getByRole('tab', { name, exact: true }));
}

function field(page: Page, name: string) {
  return page.getByLabel(name).or(page.getByPlaceholder(name));
}

test('a member can approve a request so the requester gets their money', async ({ page }) => {
  const approve = page.getByRole('button', { name: 'Approve', exact: true });
  const turnDown = page.getByRole('button', { name: 'Turn down', exact: true });

  await test.step('the requester enters', async () => {
    await page.goto('/');
    await enter(page, REQUESTER);
  });

  await test.step('the requester asks Kristian Bradtke for money', async () => {
    await control(page, 'Move money').click();
    await page.getByText('Kristian Bradtke', { exact: true }).click();
    await field(page, 'How much').fill('40');
    await field(page, 'What is it for').fill(NOTE);

    const saved = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.status() < 400,
    );
    await page.getByRole('button', { name: 'Ask for it', exact: true }).click();
    await saved;
  });

  await test.step('the requester leaves and the approver enters', async () => {
    await page.getByRole('button', { name: 'Leave', exact: true }).click();
    await expect(page.getByLabel('Member name')).toBeVisible();
    await enter(page, APPROVER);
  });

  await test.step('the approver opens the request', async () => {
    await control(page, 'Just me').click();
    await page.getByText(NOTE, { exact: true }).click();

    await expect(approve).toBeVisible();
    await expect(turnDown).toBeVisible();
  });

  await test.step('the approver approves the request', async () => {
    await approve.click();

    await expect(approve).toBeHidden();
    await expect(turnDown).toBeHidden();
    await expect(page.getByText('Ted Parisian collected from Kristian Bradtke')).toBeVisible();
    await expect(page.getByText(NOTE, { exact: true })).toBeVisible();
  });
});
