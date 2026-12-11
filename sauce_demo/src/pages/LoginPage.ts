import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  protected readonly path = '/account/login';
  readonly loginForm: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly errors: Locator;
  readonly recoverForm: Locator;
  readonly recoverEmail: Locator;
  readonly recoverSubmit: Locator;
  readonly recoverCancel: Locator;

  constructor(page: Page) {
    super(page);
    this.loginForm = page.locator('#customer_login');
    this.email = page.locator('#customer_email');
    this.password = page.locator('#customer_password');
    this.signInButton = this.loginForm.locator('input[type="submit"]');
    this.forgotPasswordLink = this.loginForm.getByRole('link', { name: 'Forgot your password?' });
    this.errors = page.locator('.errors');
    this.recoverForm = page.locator('form[action="/account/recover"]');
    this.recoverEmail = page.locator('#recover-email');
    this.recoverSubmit = this.recoverForm.locator('input[type="submit"]');
    this.recoverCancel = this.recoverForm.getByRole('link', { name: 'Cancel' });
  }

  async fillCredentials(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
  }
}
