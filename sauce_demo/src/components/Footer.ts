import type { Locator, Page } from '@playwright/test';

export class Footer {
  readonly root: Locator;
  readonly nav: Locator;
  readonly aboutText: Locator;
  readonly paymentIcons: Locator;
  readonly copyright: Locator;

  constructor(page: Page) {
    this.root = page.locator('footer');
    this.nav = this.root.locator('section.upper nav');
    this.aboutText = this.root.locator('#footer-content');
    this.paymentIcons = this.root.locator('#payment-methods img');
    this.copyright = this.root.getByText(/Copyright ©/);
  }

  link(name: string): Locator {
    return this.nav.getByRole('link', { name, exact: true });
  }
}
