import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { gotoWithRetry } from '../utils/rateLimit';

export class SearchPage extends BasePage {
  protected path = '/search';
  readonly keyword: Locator;
  readonly noResultsMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.keyword = this.content.locator('#keyword');
    this.noResultsMessage = this.keyword.filter({ hasText: 'No results found for' });
  }

  async searchFor(term: string) {
    this.path = `/search?q=${encodeURIComponent(term)}`;
    return gotoWithRetry(this.page, this.path);
  }
}
