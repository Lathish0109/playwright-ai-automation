import { expect, type Locator, type Page } from '@playwright/test';
import type { ShippingDetails } from '../utils/dataGenerator';
import { parsePrice } from '../utils/price';

/**
 * Shopify-hosted checkout (/checkouts/...). It is a different app from the theme,
 * so it does not extend BasePage. Card fields live in PCI iframes; every iframe
 * contains all card inputs, so the right one is chosen by its `name`.
 */
export class CheckoutPage {
  readonly email: Locator;
  readonly marketingOptIn: Locator;
  readonly country: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly address: Locator;
  readonly city: Locator;
  readonly postcode: Locator;
  readonly shippingMethod: Locator;
  readonly paymentError: Locator;
  readonly testGatewayInstructions: Locator;
  readonly payNowButton: Locator;
  readonly discountCode: Locator;
  readonly applyDiscount: Locator;
  readonly summary: Locator;
  readonly confirmationHeading: Locator;
  readonly confirmationNumber: Locator;
  readonly orderConfirmedText: Locator;

  constructor(readonly page: Page) {
    this.email = page.locator('input[name="email"]');
    this.marketingOptIn = page.locator('#marketing_opt_in');
    this.country = page.locator('select[name="countryCode"]');
    this.firstName = page.getByPlaceholder('First name (optional)');
    this.lastName = page.getByPlaceholder('Last name');
    this.address = page.locator('#shipping-address1');
    this.city = page.getByPlaceholder('City');
    this.postcode = page.getByPlaceholder('Postcode');
    this.shippingMethod = page.getByText('Standard Shipping', { exact: true });
    this.paymentError = page.getByText('There was an issue processing your payment', { exact: false });
    this.testGatewayInstructions = page.getByText('1 to simulate an approved transaction');
    this.payNowButton = page.locator('#checkout-pay-button');
    this.discountCode = page.getByPlaceholder('Discount code').first();
    this.applyDiscount = page.getByRole('button', { name: 'Apply' }).first();
    this.summary = page.locator('aside, [role="complementary"]').first();
    this.confirmationHeading = page.getByRole('heading', { name: /thank you/i });
    this.confirmationNumber = page.getByText(/Confirmation #\w+/);
    this.orderConfirmedText = page.getByText('Your order is confirmed');
  }

  private cardInput(iframeTitle: string, name: string): Locator {
    return this.page.frameLocator(`iframe[title="${iframeTitle}"]`).locator(`input[name="${name}"]`);
  }

  get cardNumber() {
    return this.cardInput('Card number', 'number');
  }
  get cardExpiry() {
    return this.cardInput('Expiration date (MM / YY)', 'expiry');
  }
  get cardCvv() {
    return this.cardInput('Security code', 'verification_value');
  }
  get cardName() {
    return this.cardInput('Name on card', 'name');
  }

  async waitForLoaded(): Promise<void> {
    await this.page.waitForURL(/\/checkouts\//);
    await expect(this.email).toBeVisible({ timeout: 30_000 });
  }

  lineItem(productTitle: string): Locator {
    return this.page.getByText(productTitle, { exact: true }).last();
  }

  async fillShipping(details: ShippingDetails): Promise<void> {
    await this.email.fill(details.email);
    await this.country.selectOption(details.countryCode);
    await this.firstName.fill(details.firstName);
    await this.lastName.fill(details.lastName);
    await this.address.fill(details.address);
    await this.address.press('Escape'); // close the address autocomplete dropdown
    await this.city.fill(details.city);
    await this.postcode.fill(details.postcode);
  }

  /** Card fields only accept real key strokes, so they are typed, not filled. */
  async fillCard(card: { number: string; expiry: string; cvv: string; name: string }): Promise<void> {
    await expect(this.shippingMethod).toBeVisible({ timeout: 30_000 });
    await this.cardNumber.pressSequentially(card.number, { delay: 50 });
    await this.cardExpiry.pressSequentially(card.expiry, { delay: 50 });
    await this.cardCvv.pressSequentially(card.cvv, { delay: 50 });
    await this.cardName.fill(card.name);
  }

  async payNow(): Promise<void> {
    await this.payNowButton.click();
  }

  /** A row of the order summary table, e.g. "Subtotal", "Shipping", "Total". */
  summaryValue(label: 'Subtotal' | 'Shipping' | 'Total'): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByRole('rowheader', { name: label, exact: true }) })
      .filter({ visible: true })
      .first()
      .getByRole('cell');
  }

  /**
   * Reads a money value from the summary. The visible digits are animated (they roll up
   * from £0.00), so we read the cell's accessible name, which always holds the final value.
   */
  private async readSummary(label: 'Subtotal' | 'Shipping' | 'Total'): Promise<number> {
    const cell = this.summaryValue(label);
    await expect(cell).toHaveAccessibleName(/£\d/);
    const snapshot = await cell.ariaSnapshot(); // e.g. '- cell "GBP £50.00":'
    return parsePrice(snapshot.split('\n')[0].replace('GBP', '').split('£')[1]);
  }

  /** Order total, displayed as "GBP £60.00". */
  async getTotal(): Promise<number> {
    return this.readSummary('Total');
  }

  async getSubtotal(): Promise<number> {
    return this.readSummary('Subtotal');
  }

  /** Shows a field-level validation error by its text. */
  error(text: string | RegExp): Locator {
    return this.page.getByText(text).first();
  }
}
