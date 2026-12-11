import { test, expect } from '../../src/fixtures/test-fixtures';
import { homepageFeatured, products, soldOutProducts } from '../../src/test-data/testData';

test.describe('Home page – featured products', { tag: '@catalog' }, () => {
  test(
    'TC_HOME_001 - Featured products are shown with prices',
    { tag: ['@smoke', '@P1'] },
    async ({ homePage }) => {
      await homePage.open();
      expect(await homePage.productTitles()).toEqual(homepageFeatured);
      for (const title of homepageFeatured) {
        const expected = products.find((p) => p.title === title)!;
        expect(await homePage.productCard(title).getPrice(), `${title} price`).toBe(expected.price);
      }
    },
  );

  test(
    'TC_HOME_002 - Clicking a featured product opens its product page',
    { tag: ['@regression', '@P2'] },
    async ({ homePage, productPage }) => {
      await homePage.open();
      await homePage.productCard('Grey jacket').open();
      await expect(productPage.productTitle).toHaveText('Grey jacket');
    },
  );
});

test.describe('Catalog page', { tag: '@catalog' }, () => {
  test.beforeEach(async ({ catalogPage }) => {
    await catalogPage.open();
  });

  test('TC_PLP_001 - Catalog lists every product', { tag: ['@smoke', '@P1'] }, async ({ catalogPage }) => {
    await expect(catalogPage.page).toHaveTitle('Products – Sauce Demo');
    await expect(catalogPage.heading).toHaveText('Products');
    expect((await catalogPage.productTitles()).sort()).toEqual(products.map((p) => p.title).sort());
  });

  test(
    'TC_PLP_002 - Catalog prices match the store data',
    { tag: ['@regression', '@P1'] },
    async ({ catalogPage, api }) => {
      const apiProducts = await api.getProducts();
      for (const product of apiProducts) {
        await test.step(product.title, async () => {
          const shown = await catalogPage.productCard(product.title).getPrice();
          expect(shown).toBe(Number(product.variants[0].price));
        });
      }
    },
  );

  test(
    'TC_PLP_003 - Only out-of-stock products show the "Sold Out" badge',
    { tag: ['@regression', '@P1'] },
    async ({ catalogPage }) => {
      for (const product of products) {
        const card = catalogPage.productCard(product.title);
        if (product.available) await expect(card.soldOutBadge, product.title).toHaveCount(0);
        else await expect(card.soldOutBadge, product.title).toHaveText('Sold Out');
      }
      expect(soldOutProducts.length).toBeGreaterThan(0);
    },
  );

  test(
    'TC_PLP_004 - Opening a product shows matching title and price',
    { tag: ['@regression', '@P1'] },
    async ({ catalogPage, productPage }) => {
      const card = catalogPage.productCard('Bronze sandals');
      const listedPrice = await card.getPrice();
      await card.open();
      await expect(productPage.productTitle).toHaveText('Bronze sandals');
      expect(await productPage.getPrice()).toBe(listedPrice);
    },
  );

  test('TC_PLP_005 - All product images load', { tag: ['@regression', '@P3'] }, async ({ catalogPage }) => {
    const images = catalogPage.productCards().locator('img.product');
    await expect(images).toHaveCount(products.length);
    for (const img of await images.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0))
        .toBe(true);
    }
  });
});
