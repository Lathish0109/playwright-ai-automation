import { test, expect } from '../../src/fixtures/test-fixtures';
import { productByTitle } from '../../src/test-data/testData';
import { bug } from '../../src/utils/knownBugs';

test.describe('Product detail page', { tag: '@product' }, () => {
  test(
    'TC_PDP_001 - Product page shows title, price, image, description and Add to Cart',
    {
      tag: ['@smoke', '@P1'],
    },
    async ({ productPage }) => {
      const grey = productByTitle('Grey jacket');
      await productPage.openProduct(grey.handle);
      await expect(productPage.page).toHaveTitle('Grey jacket – Sauce Demo');
      await expect(productPage.productTitle).toHaveText(grey.title);
      expect(await productPage.getPrice()).toBe(grey.price);
      await expect(productPage.featureImage).toBeVisible();
      await expect(productPage.description).toContainText(
        'This area is populated by the product description',
      );
      await expect(productPage.addToCartButton).toBeEnabled();
      await expect(productPage.addToCartButton).toHaveValue('Add to Cart');
    },
  );

  test(
    'TC_PDP_002 - Product with variants offers Size and Color options',
    { tag: ['@regression', '@P1'] },
    async ({ productPage }) => {
      const noir = productByTitle('Noir jacket');
      await productPage.openProduct(noir.handle);
      await expect(productPage.optionSelectors).toHaveCount(2);
      await expect(productPage.optionSelectors.nth(0).locator('option')).toHaveText(noir.variants!.Size);
      await expect(productPage.optionSelectors.nth(1).locator('option')).toHaveText(noir.variants!.Color);
    },
  );

  test(
    'TC_PDP_003 - Choosing Size and Color selects the matching variant',
    { tag: ['@regression', '@P1'] },
    async ({ productPage }) => {
      await productPage.openProduct('noir-jacket');
      await productPage.selectOption(0, 'L');
      await productPage.selectOption(1, 'Red');
      expect(await productPage.selectedVariantText()).toBe('L / Red - £60.00');
      expect(await productPage.getPrice()).toBe(60);
    },
  );

  test(
    'TC_PDP_004 - Sold-out product cannot be added to the cart',
    { tag: ['@regression', '@P1'] },
    async ({ productPage }) => {
      await productPage.openProduct(productByTitle('Brown Shades').handle);
      await expect(productPage.addToCartButton).toBeDisabled();
      await expect(productPage.addToCartButton).toHaveValue('Sold Out');
    },
  );

  test(
    'TC_PDP_005 - Add to Cart updates the header cart count',
    { tag: ['@smoke', '@P1'] },
    async ({ productPage, api }) => {
      await productPage.openProduct('striped-top');
      await expect(productPage.header.cartCount).toHaveText('(0)');
      await productPage.addToCart();
      await expect(productPage.header.cartCount).toHaveText('(1)');
      expect((await api.getCart()).item_count).toBe(1);
    },
  );

  test(
    'TC_PDP_006 - The selected variant is the one added to the cart',
    { tag: ['@regression', '@P1'] },
    async ({ productPage, cartPage }) => {
      await productPage.openProduct('noir-jacket');
      await productPage.selectOption(0, 'M');
      await productPage.selectOption(1, 'Red');
      await productPage.addToCart();
      await cartPage.open();
      await expect(cartPage.lines).toHaveCount(1);
      await expect(cartPage.line('Noir jacket').name).toHaveText('Noir jacket - M / Red');
    },
  );

  test(
    'TC_PDP_007 - Product URL handle matches the product name',
    {
      tag: ['@regression', '@P4', '@bug'],
      annotation: bug('BUG-003'),
    },
    async ({ api }) => {
      test.fail(); // Known defect BUG-003
      const products = await api.getProducts();
      for (const p of products) {
        const slug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        expect.soft(p.handle, `${p.title} handle`).toBe(slug);
      }
    },
  );
});
