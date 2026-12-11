import type { Locator, Page, Response } from '@playwright/test';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ProductCard } from '../components/ProductCard';
import { gotoWithRetry } from '../utils/rateLimit';

/** Everything shared by the storefront pages: header, footer, breadcrumb, product grid, navigation. */
export abstract class BasePage {
  readonly header: Header;
  readonly footer: Footer;
  readonly content: Locator;
  readonly heading: Locator;
  readonly breadcrumb: Locator;

  /** Path of the page relative to baseURL, e.g. "/cart". */
  protected abstract readonly path: string;

  constructor(readonly page: Page) {
    this.header = new Header(page);
    this.footer = new Footer(page);
    this.content = page.locator('#page-content');
    this.heading = this.content.locator('h1').first();
    this.breadcrumb = page.locator('#breadcrumb');
  }

  async open(): Promise<Response | null> {
    return gotoWithRetry(this.page, this.path);
  }

  async title(): Promise<string> {
    return this.page.title();
  }

  /** Product tiles rendered inside the page content (catalog, search, home). */
  productCards(): Locator {
    return this.page.locator('a[id^="product-"]:has(h3)');
  }

  productCard(title: string): ProductCard {
    return new ProductCard(this.productCards().filter({ has: this.page.locator('h3', { hasText: title }) }));
  }

  async productTitles(): Promise<string[]> {
    return (await this.productCards().locator('h3').allInnerTexts()).map((t) => t.trim());
  }
}
