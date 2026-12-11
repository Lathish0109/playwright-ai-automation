import type { Locator } from '@playwright/test';
import { parsePrice } from '../utils/price';

/** One product tile in a product grid (home page, catalog, search results). */
export class ProductCard {
  readonly title: Locator;
  readonly price: Locator;
  readonly image: Locator;
  readonly soldOutBadge: Locator;

  constructor(readonly root: Locator) {
    this.title = root.locator('h3');
    this.price = root.locator('h4');
    this.image = root.locator('img').first();
    this.soldOutBadge = root.locator('.sold-out');
  }

  async getTitle(): Promise<string> {
    return (await this.title.innerText()).trim();
  }

  async getPrice(): Promise<number> {
    return parsePrice(await this.price.textContent());
  }

  async isSoldOut(): Promise<boolean> {
    return this.soldOutBadge.isVisible();
  }

  async open(): Promise<void> {
    await this.root.click();
  }
}
