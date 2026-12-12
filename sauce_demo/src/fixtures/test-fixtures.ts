import { test as base, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { HomePage } from '../pages/HomePage';
import { CatalogPage } from '../pages/CatalogPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { SearchPage } from '../pages/SearchPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountPage } from '../pages/AccountPage';
import { AboutPage, BlogPage } from '../pages/ContentPages';
import { CheckoutPage } from '../pages/CheckoutPage';
import { StorefrontApi } from '../api/StorefrontApi';

/** Saved session of the registered customer, created by `npm run auth:save`. */
export const AUTH_FILE = path.resolve(__dirname, '../../.auth/customer.json');
export const hasSavedLogin = () => fs.existsSync(AUTH_FILE);

/** Pause before each test, in ms. Set on CI to stay under the store's rate limit. */
const PACE_MS = Number(process.env.PACE_MS ?? 0);

type Pages = {
  pace: void;
  homePage: HomePage;
  catalogPage: CatalogPage;
  productPage: ProductPage;
  cartPage: CartPage;
  searchPage: SearchPage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  accountPage: AccountPage;
  blogPage: BlogPage;
  aboutPage: AboutPage;
  checkoutPage: CheckoutPage;
  /** Storefront API sharing cookies (and therefore the cart) with `page`. */
  api: StorefrontApi;
};

export const test = base.extend<Pages>({
  pace: [
    async ({}, use) => {
      if (PACE_MS) await new Promise((resolve) => setTimeout(resolve, PACE_MS));
      await use();
    },
    { auto: true },
  ],
  homePage: async ({ page }, use) => use(new HomePage(page)),
  catalogPage: async ({ page }, use) => use(new CatalogPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  blogPage: async ({ page }, use) => use(new BlogPage(page)),
  aboutPage: async ({ page }, use) => use(new AboutPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  api: async ({ page }, use) => use(new StorefrontApi(page.request)),
});

export { expect };
