import { test, expect, AUTH_FILE, hasSavedLogin } from '../../src/fixtures/test-fixtures';
import { bug } from '../../src/utils/knownBugs';
import { newCustomer } from '../../src/utils/dataGenerator';

/*
 * Login and Register are protected by hCaptcha, so submitting them is covered by
 * manual test cases (TC_ACC_007–009). Automation covers the page UI, browser-side
 * validation, and (with a saved session from `npm run auth:save`) the logged-in area.
 */
test.describe('Customer account – guest', { tag: '@account' }, () => {
  test(
    'TC_ACC_001 - Login page shows email, password, Sign In and forgot-password link',
    {
      tag: ['@smoke', '@P1'],
    },
    async ({ loginPage }) => {
      await loginPage.open();
      await expect(loginPage.page).toHaveTitle(/Account – Sauce Demo|Login/);
      await expect(loginPage.email).toHaveAttribute('type', 'email');
      await expect(loginPage.password).toHaveAttribute('type', 'password');
      await expect(loginPage.signInButton).toHaveValue('Sign In');
      await expect(loginPage.forgotPasswordLink).toBeVisible();
      await expect(loginPage.recoverForm).toBeHidden();
    },
  );

  test(
    'TC_ACC_002 - "Forgot your password?" swaps to the reset form and Cancel swaps back',
    {
      tag: ['@regression', '@P2'],
    },
    async ({ loginPage }) => {
      await loginPage.open();
      await loginPage.forgotPasswordLink.click();
      await expect(loginPage.recoverEmail).toBeVisible();
      await expect(loginPage.email).toBeHidden();
      await loginPage.recoverCancel.click();
      await expect(loginPage.email).toBeVisible();
      await expect(loginPage.recoverEmail).toBeHidden();
    },
  );

  test(
    'TC_ACC_003 - Login rejects a badly formatted email before submitting',
    { tag: ['@regression', '@P2'] },
    async ({ loginPage, page }) => {
      await loginPage.open();
      await loginPage.fillCredentials('not-an-email', 'whatever123');
      await loginPage.signInButton.click();
      await expect(page).toHaveURL(/\/account\/login$/);
      const message = await loginPage.email.evaluate((el: HTMLInputElement) => el.validationMessage);
      expect(message).not.toBe('');
    },
  );

  test(
    'TC_ACC_004 - Register page shows all fields',
    { tag: ['@smoke', '@P1'] },
    async ({ registerPage }) => {
      await registerPage.open();
      await expect(registerPage.heading).toHaveText('Create Account');
      await expect(registerPage.firstName).toBeVisible();
      await expect(registerPage.lastName).toBeVisible();
      await expect(registerPage.email).toHaveAttribute('type', 'email');
      await expect(registerPage.password).toHaveAttribute('type', 'password');
      await expect(registerPage.createButton).toHaveValue('Create');
    },
  );

  test(
    'TC_ACC_005 - Register rejects a badly formatted email before submitting',
    { tag: ['@regression', '@P2'] },
    async ({ registerPage, page }) => {
      await registerPage.open();
      await registerPage.fillForm({ ...newCustomer(), email: 'invalid@' });
      await registerPage.createButton.click();
      await expect(page).toHaveURL(/\/account\/register$/);
      const message = await registerPage.email.evaluate((el: HTMLInputElement) => el.validationMessage);
      expect(message).not.toBe('');
    },
  );

  test(
    'TC_ACC_006 - Register page has unique element ids',
    {
      tag: ['@regression', '@P4', '@bug', '@a11y'],
      annotation: bug('BUG-002'),
    },
    async ({ registerPage, page }) => {
      test.fail(); // Known defect BUG-002
      await registerPage.open();
      for (const id of ['first_name', 'last_name', 'email', 'password']) {
        expect.soft(await page.locator(`[id="${id}"]`).count(), `#${id} count`).toBe(1);
      }
    },
  );

  test(
    'TC_ACC_012 - Account page requires login',
    { tag: ['@regression', '@P1', '@security'] },
    async ({ accountPage, page }) => {
      await accountPage.open();
      await expect(page).toHaveURL(/\/account\/login/);
    },
  );
});

test.describe('Customer account – logged in', { tag: ['@account', '@auth'] }, () => {
  test.skip(!hasSavedLogin(), 'No saved login session. Run `npm run auth:save` once to enable these tests.');
  test.use({ storageState: hasSavedLogin() ? AUTH_FILE : undefined });

  test(
    'TC_ACC_010 - Logged-in customer sees their account page',
    { tag: ['@regression', '@P1'] },
    async ({ accountPage, page }) => {
      await accountPage.open();
      await expect(page).toHaveURL(/\/account$/);
      await expect(accountPage.heading).toBeVisible();
      await expect(accountPage.logoutLink).toBeVisible();
    },
  );

  test(
    'TC_ACC_011 - Logging out ends the session',
    { tag: ['@regression', '@P2'] },
    async ({ accountPage, page }) => {
      // Runs on a copy of the session cookie, logging out here does not affect the saved file.
      await accountPage.open();
      await accountPage.logoutLink.click();
      await accountPage.open();
      await expect(page).toHaveURL(/\/account\/login/);
    },
  );
});
