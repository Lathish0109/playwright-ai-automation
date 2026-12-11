import { test, expect } from '../../src/fixtures/test-fixtures';
import { gotoWithRetry } from '../../src/utils/rateLimit';

test.describe('Navigation & layout', { tag: '@navigation' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test(
    'TC_NAV_001 - Home page loads with title, logo and tagline',
    { tag: ['@smoke', '@P1'] },
    async ({ homePage }) => {
      await expect(homePage.page).toHaveTitle('Sauce Demo');
      await expect(homePage.header.logo).toBeVisible();
      await expect(homePage.header.tagline).toBeVisible();
      await expect(homePage.header.searchField).toBeVisible();
      await expect(homePage.header.cartCount).toHaveText('(0)');
    },
  );

  test(
    'TC_NAV_002 - Main menu links open the correct pages',
    { tag: ['@smoke', '@P1'] },
    async ({ homePage, page }) => {
      const menu = [
        { name: 'Catalog', url: /\/collections\/all$/, title: 'Products – Sauce Demo' },
        { name: 'Blog', url: /\/blogs\/news$/, title: 'News – Sauce Demo' },
        { name: 'About Us', url: /\/pages\/about-us$/, title: 'About Us – Sauce Demo' },
        { name: 'Home', url: /\/$/, title: 'Sauce Demo' },
      ];
      for (const item of menu) {
        await test.step(`Menu → ${item.name}`, async () => {
          await homePage.header.menuLink(item.name).click();
          await expect(page).toHaveURL(item.url);
          await expect(page).toHaveTitle(item.title);
        });
      }
    },
  );

  test(
    'TC_NAV_003 - Top bar links open Search, About Us, Log In and Sign up',
    { tag: ['@regression', '@P2'] },
    async ({ homePage, page }) => {
      const links = [
        { name: 'Search', url: /\/search$/ },
        { name: 'About Us', url: /\/pages\/about-us$/ },
        { name: 'Log In', url: /\/account\/login$/ },
        { name: 'Sign up', url: /\/account\/register$/ },
      ];
      for (const link of links) {
        await test.step(`Top bar → ${link.name}`, async () => {
          await homePage.header.topNavLink(link.name).click();
          await expect(page).toHaveURL(link.url);
        });
      }
    },
  );

  test(
    'TC_NAV_004 - Clicking the logo returns to the home page',
    { tag: ['@regression', '@P3'] },
    async ({ homePage, page }) => {
      await homePage.header.menuLink('Catalog').click();
      await expect(page).toHaveURL(/collections/);
      await homePage.header.logo.click();
      await expect(page).toHaveURL(/\/$/);
    },
  );

  test(
    'TC_NAV_005 - Footer shows links, about text, payment icons and copyright',
    { tag: ['@regression', '@P3'] },
    async ({ homePage }) => {
      const { footer } = homePage;
      await expect(footer.link('Search')).toHaveAttribute('href', '/search');
      await expect(footer.link('About Us')).toHaveAttribute('href', '/pages/about-us');
      await expect(footer.aboutText).toContainText('This is a demo site created for Sauce');
      await expect(footer.paymentIcons).toHaveCount(3);
      await expect(footer.copyright).toContainText(`Copyright © ${new Date().getFullYear()} Sauce Demo`);
    },
  );

  test(
    'TC_NAV_006 - Breadcrumb shows the path to the current page',
    { tag: ['@regression', '@P3'] },
    async ({ catalogPage }) => {
      await catalogPage.open();
      await expect(catalogPage.breadcrumb.getByRole('link', { name: 'Home' })).toBeVisible();
      await expect(catalogPage.breadcrumb.locator('a.active')).toHaveText('Products');
    },
  );

  test('TC_NAV_007 - Unknown URL returns a 404 page', { tag: ['@regression', '@P2'] }, async ({ page }) => {
    const response = await gotoWithRetry(page, '/pages/this-page-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(/404|not found/i);
  });

  test(
    'TC_NAV_008 - Header "Check Out" link opens the cart',
    { tag: ['@regression', '@P3'] },
    async ({ homePage, page }) => {
      await homePage.header.checkoutLink.click();
      await expect(page).toHaveURL(/\/cart$/);
    },
  );
});
