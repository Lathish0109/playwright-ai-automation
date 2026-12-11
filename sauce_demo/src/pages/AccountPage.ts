import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class AccountPage extends BasePage {
  protected readonly path = '/account';
  readonly orderHistory: Locator;
  readonly accountDetails: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.orderHistory = this.content.getByText(/order history|you haven't placed any orders/i).first();
    this.accountDetails = this.content.getByText(/account details/i).first();
    this.logoutLink = page.getByRole('link', { name: /log ?out/i }).first();
  }
}
