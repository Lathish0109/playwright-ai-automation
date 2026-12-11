import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class BlogPage extends BasePage {
  protected readonly path = '/blogs/news';
  readonly articles: Locator;

  constructor(page: Page) {
    super(page);
    this.articles = this.content.locator('article.post');
  }

  articleLink(title: string): Locator {
    return this.articles.locator('h2 a', { hasText: title });
  }
}

export class AboutPage extends BasePage {
  protected readonly path = '/pages/about-us';
  readonly body: Locator;

  constructor(page: Page) {
    super(page);
    this.body = this.content.locator('.wysiwyg');
  }
}
