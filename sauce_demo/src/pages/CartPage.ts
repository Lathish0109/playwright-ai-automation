import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

export class CartLine {
  readonly name: Locator;
  readonly unitPrice: Locator;
  readonly quantity: Locator;
  readonly lineTotal: Locator;
  readonly removeLink: Locator;

  constructor(readonly root: Locator) {
    this.name = root.locator('.description h3 a');
    this.unitPrice = root.locator('.price');
    this.quantity = root.locator('input[name="updates[]"]');
    this.lineTotal = root.locator('.total');
    this.removeLink = root.locator('.remove a');
  }

  async getUnitPrice() {
    return parsePrice(await this.unitPrice.textContent());
  }

  async getLineTotal() {
    return parsePrice(await this.lineTotal.textContent());
  }

  async getQuantity() {
    return Number(await this.quantity.inputValue());
  }
}

export class CartPage extends BasePage {
  protected readonly path = '/cart';
  readonly form: Locator;
  readonly lines: Locator;
  readonly total: Locator;
  readonly emptyMessage: Locator;
  readonly continueShopping: Locator;
  readonly note: Locator;
  readonly updateButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.form = this.content.locator('form[action="/cart"]');
    this.lines = this.form.locator('.row:has(input[name="updates[]"])');
    this.total = this.form.locator('.cart.total h2');
    this.emptyMessage = this.content.getByText(/your cart is currently empty/i);
    this.continueShopping = this.content.getByRole('link', { name: /continue shopping/i });
    this.note = this.form.locator('#note');
    this.updateButton = this.form.locator('#update');
    this.checkoutButton = this.form.locator('#checkout');
  }

  line(productText: string): CartLine {
    return new CartLine(this.lines.filter({ hasText: productText }));
  }

  async getTotal(): Promise<number> {
    return parsePrice(await this.total.textContent());
  }

  async setQuantity(productText: string, quantity: number | string): Promise<void> {
    await this.line(productText).quantity.fill(String(quantity));
    await Promise.all([this.page.waitForURL(/\/cart/), this.updateButton.click()]);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async remove(productText: string): Promise<void> {
    await this.line(productText).removeLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
    await this.page.waitForURL(/\/checkouts\//);
  }
}
