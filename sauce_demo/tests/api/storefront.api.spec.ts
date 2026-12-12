import { test, expect } from '@playwright/test';
import { StorefrontApi } from '../../src/api/StorefrontApi';
import { products, variantIdOf } from '../../src/test-data/testData';
import { requestWithRetry } from '../../src/utils/rateLimit';
import { bug } from '../../src/utils/knownBugs';

test.describe('Storefront API', { tag: '@api' }, () => {
  test(
    'TC_API_001 - /products.json lists every product with variants',
    { tag: ['@smoke', '@P1'] },
    async ({ request }) => {
      const api = new StorefrontApi(request);
      const list = await api.getProducts();
      expect(list.map((p) => p.handle).sort()).toEqual(products.map((p) => p.handle).sort());
      for (const p of list) {
        expect(p.title, p.handle).toBeTruthy();
        expect(p.variants.length, `${p.handle} variants`).toBeGreaterThan(0);
      }
    },
  );

  test(
    'TC_API_002 - Prices and stock in the API match the expected catalogue',
    { tag: ['@regression', '@P1'] },
    async ({ request }) => {
      const list = await new StorefrontApi(request).getProducts();
      for (const expected of products) {
        const actual = list.find((p) => p.handle === expected.handle)!;
        expect
          .soft(actual.variants.map((v) => v.id).sort(), `${expected.title} variant ids`)
          .toEqual(Object.values(expected.variantIds).sort());
        expect.soft(Number(actual.variants[0].price), `${expected.title} price`).toBe(expected.price);
        expect
          .soft(
            actual.variants.some((v) => v.available),
            `${expected.title} available`,
          )
          .toBe(expected.available);
      }
    },
  );

  test(
    'TC_API_003 - Cart API adds, reads and clears items',
    { tag: ['@regression', '@P2'] },
    async ({ request }) => {
      const api = new StorefrontApi(request);
      await api.addToCart('grey-jacket', 2);
      let cart = await api.getCart();
      expect(cart.item_count).toBe(2);
      expect(cart.total_price).toBe(11000); // pence
      await api.clearCart();
      cart = await api.getCart();
      expect(cart.item_count).toBe(0);
    },
  );

  test(
    'TC_API_004 - Sold-out product cannot be added to the cart',
    {
      tag: ['@regression', '@P2', '@bug'],
      annotation: bug('BUG-001'),
    },
    async ({ request }) => {
      test.fail(); // Known defect BUG-001
      const api = new StorefrontApi(request);
      const id = variantIdOf('brown-shades');
      const res = await requestWithRetry(() => request.post('/cart/add.js', { form: { id, quantity: 1 } }));
      expect.soft(res.status(), 'add sold-out item').toBe(422);
      expect((await api.getCart()).item_count, 'items in cart').toBe(0);
    },
  );

  test(
    'TC_API_005 - Unknown product handle returns 404',
    { tag: ['@regression', '@P3'] },
    async ({ request }) => {
      const res = await requestWithRetry(() => request.get('/products/does-not-exist-xyz.json'));
      expect(res.status()).toBe(404);
    },
  );
});
