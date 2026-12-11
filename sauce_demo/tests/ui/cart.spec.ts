import { test, expect } from '../../src/fixtures/test-fixtures';
import { money } from '../../src/utils/price';
import { bug } from '../../src/utils/knownBugs';
import { CartLine } from '../../src/pages/CartPage';

test.describe('Shopping cart', { tag: '@cart' }, () => {
  test(
    'TC_CART_001 - Empty cart shows a message and a Continue Shopping link',
    { tag: ['@smoke', '@P1'] },
    async ({ cartPage, page }) => {
      await cartPage.open();
      await expect(cartPage.heading).toHaveText('My Cart');
      await expect(cartPage.emptyMessage).toBeVisible();
      await cartPage.continueShopping.click();
      await expect(page).toHaveURL(/\/collections\/all$/);
    },
  );

  test(
    'TC_CART_002 - Added item shows name, unit price, quantity and line total',
    { tag: ['@smoke', '@P1'] },
    async ({ api, cartPage }) => {
      await api.addToCart('grey-jacket', 1);
      await cartPage.open();
      const line = cartPage.line('Grey jacket');
      await expect(line.name).toHaveText('Grey jacket - Grey jacket');
      expect(await line.getUnitPrice()).toBe(55);
      expect(await line.getQuantity()).toBe(1);
      expect(await line.getLineTotal()).toBe(55);
      expect(await cartPage.getTotal()).toBe(55);
    },
  );

  test(
    'TC_CART_003 - Updating quantity recalculates line total and cart total',
    { tag: ['@regression', '@P1'] },
    async ({ api, cartPage }) => {
      await api.addToCart('striped-top', 1);
      await cartPage.open();
      await cartPage.setQuantity('Striped top', 3);
      const line = cartPage.line('Striped top');
      expect(await line.getQuantity()).toBe(3);
      expect(await line.getLineTotal()).toBe(150);
      expect(await cartPage.getTotal()).toBe(150);
      await expect(cartPage.header.cartCount).toHaveText('(3)');
    },
  );

  test(
    'TC_CART_004 - Cart total is the sum of all line totals',
    { tag: ['@regression', '@P1'] },
    async ({ api, cartPage }) => {
      await api.addToCart('grey-jacket', 2);
      await api.addToCart('bronze-sandals', 1);
      await api.addToCart('noir-jacket', 1, ['S', 'Blue']);
      await cartPage.open();
      await expect(cartPage.lines).toHaveCount(3);
      let sum = 0;
      for (const row of await cartPage.lines.all()) {
        const line = new CartLine(row);
        expect(money((await line.getUnitPrice()) * (await line.getQuantity()))).toBe(
          await line.getLineTotal(),
        );
        sum += await line.getLineTotal();
      }
      expect(await cartPage.getTotal()).toBe(money(sum));
      expect(money(sum)).toBe(money(55 * 2 + 39.99 + 60));
    },
  );

  test(
    'TC_CART_005 - Removing the only item empties the cart',
    { tag: ['@regression', '@P1'] },
    async ({ api, cartPage }) => {
      await api.addToCart('striped-top');
      await cartPage.open();
      await cartPage.remove('Striped top');
      await expect(cartPage.emptyMessage).toBeVisible();
      await expect(cartPage.header.cartCount).toHaveText('(0)');
    },
  );

  test(
    'TC_CART_006 - Adding the same product twice merges into one line',
    { tag: ['@regression', '@P2'] },
    async ({ productPage, cartPage }) => {
      await productPage.openProduct('striped-top');
      await productPage.addToCart();
      await productPage.addToCart();
      await cartPage.open();
      await expect(cartPage.lines).toHaveCount(1);
      expect(await cartPage.line('Striped top').getQuantity()).toBe(2);
    },
  );

  test(
    'TC_CART_007 - Cart contents survive a page reload',
    { tag: ['@regression', '@P2'] },
    async ({ api, cartPage, page }) => {
      await api.addToCart('bronze-sandals');
      await cartPage.open();
      await page.reload();
      await expect(cartPage.line('Bronze sandals').name).toBeVisible();
    },
  );

  test(
    'TC_CART_008 - Setting quantity to 0 removes the item',
    { tag: ['@regression', '@P2'] },
    async ({ api, cartPage }) => {
      await api.addToCart('grey-jacket');
      await cartPage.open();
      await cartPage.setQuantity('Grey jacket', 0);
      await expect(cartPage.emptyMessage).toBeVisible();
    },
  );

  test(
    'TC_CART_009 - Quantity field accepts numbers only',
    {
      tag: ['@regression', '@P4', '@bug'],
      annotation: bug('BUG-005'),
    },
    async ({ api, cartPage }) => {
      test.fail(); // Known defect BUG-005
      await api.addToCart('grey-jacket');
      await cartPage.open();
      await expect(cartPage.line('Grey jacket').quantity).toHaveAttribute('type', 'number');
    },
  );

  test(
    'TC_CART_010 - Checkout button opens the Shopify checkout',
    { tag: ['@smoke', '@P1'] },
    async ({ api, cartPage, checkoutPage }) => {
      await api.addToCart('striped-top');
      await cartPage.open();
      await cartPage.checkout();
      await checkoutPage.waitForLoaded();
      await expect(checkoutPage.lineItem('Striped top')).toBeVisible();
    },
  );
});
