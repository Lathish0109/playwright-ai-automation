import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  protected readonly path = '/account/register';
  readonly form: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly createButton: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.locator('#create_customer');
    // The theme reuses these ids on wrapper <div>s too (see BUG report), so scope to <input>.
    this.firstName = this.form.locator('input#first_name');
    this.lastName = this.form.locator('input#last_name');
    this.email = this.form.locator('input#email');
    this.password = this.form.locator('input#password');
    this.createButton = this.form.locator('input[type="submit"]');
  }

  async fillForm(data: { firstName: string; lastName: string; email: string; password: string }) {
    await this.firstName.fill(data.firstName);
    await this.lastName.fill(data.lastName);
    await this.email.fill(data.email);
    await this.password.fill(data.password);
  }
}
