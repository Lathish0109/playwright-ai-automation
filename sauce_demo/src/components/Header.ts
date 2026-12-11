import type { Locator, Page } from '@playwright/test';
import { parsePrice } from '../utils/price';

/** Top bar (search, account links, mini cart), logo and the left-hand main menu. */
export class Header {
  readonly searchField: Locator;
  readonly searchSubmit: Locator;
  readonly topNav: Locator;
  readonly loginLink: Locator;
  readonly signUpLink: Locator;
  readonly logoutLink: Locator;
  readonly accountLink: Locator;
  readonly cartCount: Locator;
  readonly checkoutLink: Locator;
  readonly logo: Locator;
  readonly tagline: Locator;
  readonly mainMenu: Locator;

  constructor(private readonly page: Page) {
    const upper = page.locator('header .container.upper');
    this.searchField = upper.locator('#search-field');
    this.searchSubmit = upper.locator('#search-submit');
    this.topNav = upper.locator('nav');
    this.loginLink = page.locator('#customer_login_link');
    this.signUpLink = page.locator('#customer_register_link');
    this.logoutLink = this.topNav.getByRole('link', { name: /log ?out/i });
    this.accountLink = this.topNav.getByRole('link', { name: /my account|account/i });
    this.cartCount = page.locator('#cart-target-desktop');
    this.checkoutLink = page.locator('#minicart a.checkout');
    this.logo = page.locator('#logo a');
    this.tagline = page.getByText('Just a demo site showing off what Sauce can do.');
    this.mainMenu = page.locator('#main-menu');
  }

  menuLink(name: string): Locator {
    return this.mainMenu.getByRole('link', { name, exact: true });
  }

  topNavLink(name: string): Locator {
    return this.topNav.getByRole('link', { name, exact: true });
  }

  async search(term: string): Promise<void> {
    await this.searchField.fill(term);
    await this.searchField.press('Enter');
    await this.page.waitForURL(/\/search/);
  }

  /** Reads "(3)" from "My Cart (3)". */
  async getCartCount(): Promise<number> {
    return parsePrice(await this.cartCount.textContent());
  }
}
