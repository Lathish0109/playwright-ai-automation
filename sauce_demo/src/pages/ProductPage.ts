import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { gotoWithRetry } from '../utils/rateLimit';
import { parsePrice } from '../utils/price';

export class ProductPage extends BasePage {
  protected path = '/';
  readonly productTitle: Locator;
  readonly price: Locator;
  readonly optionSelectors: Locator;
  readonly variantSelect: Locator;
  readonly addToCartButton: Locator;
  readonly description: Locator;
  readonly featureImage: Locator;

  constructor(page: Page) {
    super(page);
    const buy = page.locator('#buy');
    this.productTitle = buy.locator('h1');
    this.price = buy.locator('#product-price');
    this.optionSelectors = buy.locator('select.single-option-selector');
    this.variantSelect = buy.locator('#product-select');
    this.addToCartButton = buy.locator('#add');
    this.description = page.locator('#product-info');
    this.featureImage = page.locator('#feature-image');
  }

  async openProduct(handle: string) {
    this.path = `/products/${handle}`;
    return gotoWithRetry(this.page, this.path);
  }

  async getPrice(): Promise<number> {
    return parsePrice(await this.price.textContent());
  }

  /** Selects an option such as Size = "M" (index 0) or Color = "Red" (index 1). */
  async selectOption(index: number, value: string): Promise<void> {
    await this.optionSelectors.nth(index).selectOption(value);
  }

  /** The text of the hidden master variant select, e.g. "M / Red - £60.00". */
  async selectedVariantText(): Promise<string> {
    return this.variantSelect.evaluate((s: HTMLSelectElement) => s.options[s.selectedIndex].text.trim());
  }

  /** Clicks "Add to Cart" and waits for the AJAX call to finish. */
  async addToCart(): Promise<void> {
    const response = this.page.waitForResponse((r) => r.url().includes('/cart/add'));
    await this.addToCartButton.click();
    await response;
  }
}
