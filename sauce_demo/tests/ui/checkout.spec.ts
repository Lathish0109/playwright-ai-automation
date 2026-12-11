import { test, expect } from '../../src/fixtures/test-fixtures';
import { shippingCost, testCards } from '../../src/test-data/testData';
import { ukShippingDetails } from '../../src/utils/dataGenerator';
import { bug } from '../../src/utils/knownBugs';
import { money } from '../../src/utils/price';

/**
 * Checkout uses Shopify's Test Payment Gateway: card "1" approves, "2" declines,
 * "3" simulates a gateway failure. No real money is involved.
 * Guest checkout emails use @example.com so no real mail is sent.
 */
test.describe('Checkout', { tag: '@checkout' }, () => {
  test.beforeEach(async ({ api, cartPage, checkoutPage }) => {
    await api.addToCart('striped-top', 1);
    await cartPage.open();
    await cartPage.checkout();
    await checkoutPage.waitForLoaded();
  });

  test(
    'TC_CHK_001 - Checkout shows the cart item, subtotal and test gateway',
    { tag: ['@smoke', '@P1'] },
    async ({ checkoutPage }) => {
      await expect(checkoutPage.page).toHaveTitle(/Checkout - Sauce Demo/);
      await expect(checkoutPage.lineItem('Striped top')).toBeVisible();
      expect(await checkoutPage.getTotal()).toBe(50);
      await expect(checkoutPage.testGatewayInstructions).toBeVisible();
    },
  );

  test(
    'TC_CHK_002 - Paying with an empty form shows required-field errors',
    { tag: ['@regression', '@P1'] },
    async ({ checkoutPage }) => {
      await checkoutPage.payNow();
      for (const message of [
        'Enter an email',
        'Enter a last name',
        'Enter an address',
        'Enter a city',
        'Enter a card number',
        'Enter a valid expiration date',
        'Enter the CVV or security code on your card',
      ]) {
        await expect.soft(checkoutPage.error(message), message).toBeVisible();
      }
    },
  );

  test(
    'TC_CHK_003 - Invalid email is rejected',
    { tag: ['@regression', '@P2'] },
    async ({ checkoutPage }) => {
      await checkoutPage.email.fill('not-an-email');
      await checkoutPage.payNow();
      await expect(checkoutPage.error('Enter a valid email')).toBeVisible();
    },
  );

  test(
    'TC_CHK_004 - Standard shipping of £10 is added to the total',
    { tag: ['@regression', '@P1'] },
    async ({ checkoutPage }) => {
      await checkoutPage.fillShipping(ukShippingDetails());
      await expect(checkoutPage.shippingMethod).toBeVisible({ timeout: 30_000 });
      await expect(checkoutPage.page.getByText('£10.00').first()).toBeVisible();
      await expect.poll(() => checkoutPage.getTotal()).toBe(money(50 + shippingCost));
    },
  );

  test(
    'TC_CHK_005 - Invalid discount code is rejected',
    { tag: ['@regression', '@P3'] },
    async ({ checkoutPage }) => {
      await checkoutPage.discountCode.fill('NOTAREALCODE');
      await checkoutPage.applyDiscount.click();
      await expect(checkoutPage.error('Enter a valid discount code')).toBeVisible();
      expect(await checkoutPage.getTotal()).toBe(50);
    },
  );

  test(
    'TC_CHK_006 - Guest places a successful test order',
    { tag: ['@smoke', '@e2e', '@P1'] },
    async ({ checkoutPage, page }) => {
      const buyer = ukShippingDetails();
      await checkoutPage.fillShipping(buyer);
      await checkoutPage.fillCard({
        number: testCards.approved,
        expiry: testCards.expiry,
        cvv: testCards.cvv,
        name: `${buyer.firstName} ${buyer.lastName}`,
      });
      await checkoutPage.payNow();
      await expect(page).toHaveURL(/thank-you/, { timeout: 60_000 });
      await expect(checkoutPage.confirmationHeading).toHaveText(`Thank you, ${buyer.firstName}!`);
      await expect(checkoutPage.confirmationNumber).toBeVisible();
      await expect(checkoutPage.orderConfirmedText).toBeVisible();
      test.info().annotations.push({
        type: 'order',
        description: (await checkoutPage.confirmationNumber.textContent()) ?? '',
      });
    },
  );

  for (const scenario of [
    { id: 'TC_CHK_007', name: 'Declined card', card: testCards.declined },
    { id: 'TC_CHK_008', name: 'Payment gateway failure', card: testCards.gatewayFailure },
  ]) {
    test(
      `${scenario.id} - ${scenario.name} shows a payment error and no order is placed`,
      {
        tag: ['@regression', '@P1'],
      },
      async ({ checkoutPage, page }) => {
        await checkoutPage.fillShipping(ukShippingDetails());
        await checkoutPage.fillCard({
          number: scenario.card,
          expiry: testCards.expiry,
          cvv: testCards.cvv,
          name: 'Test Buyer',
        });
        await checkoutPage.payNow();
        await expect(checkoutPage.paymentError).toBeVisible({ timeout: 60_000 });
        await expect(page).not.toHaveURL(/thank-you/);
      },
    );
  }

  test(
    'TC_CHK_009 - Marketing emails checkbox is not pre-ticked',
    {
      tag: ['@regression', '@P2', '@bug', '@compliance'],
      annotation: bug('BUG-004'),
    },
    async ({ checkoutPage }) => {
      test.fail(); // Known defect BUG-004
      await expect(checkoutPage.marketingOptIn).not.toBeChecked();
    },
  );
});

test.describe('Checkout – multiple items', { tag: '@checkout' }, () => {
  test(
    'TC_CHK_010 - Order with several products and quantities completes with the right total',
    {
      tag: ['@e2e', '@regression', '@P1'],
    },
    async ({ api, cartPage, checkoutPage, page }) => {
      await api.addToCart('grey-jacket', 2);
      await api.addToCart('noir-jacket', 1, ['M', 'Red']);
      await cartPage.open();
      const cartTotal = await cartPage.getTotal();
      expect(cartTotal).toBe(170);
      await cartPage.checkout();
      await checkoutPage.waitForLoaded();

      const buyer = ukShippingDetails();
      await checkoutPage.fillShipping(buyer);
      await checkoutPage.fillCard({
        number: testCards.approved,
        expiry: testCards.expiry,
        cvv: testCards.cvv,
        name: 'Test Buyer',
      });
      await expect.poll(() => checkoutPage.getTotal()).toBe(money(cartTotal + shippingCost));
      await checkoutPage.payNow();
      await expect(page).toHaveURL(/thank-you/, { timeout: 60_000 });
      await expect(checkoutPage.orderConfirmedText).toBeVisible();
    },
  );
});
