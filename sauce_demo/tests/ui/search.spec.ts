import { test, expect } from '../../src/fixtures/test-fixtures';
import { searchTerms } from '../../src/test-data/testData';

test.describe('Search', { tag: '@search' }, () => {
  test(
    'TC_SRCH_001 - Searching from the header returns matching products',
    { tag: ['@smoke', '@P1'] },
    async ({ homePage, searchPage }) => {
      const { term, expected } = searchTerms.multipleResults;
      await homePage.open();
      await homePage.header.search(term);
      await expect(searchPage.heading).toHaveText('Search Results');
      await expect(searchPage.page).toHaveTitle(
        `Search: ${expected.length} results found for "${term}" – Sauce Demo`,
      );
      expect((await searchPage.productTitles()).sort()).toEqual([...expected].sort());
    },
  );

  test(
    'TC_SRCH_002 - Search is case-insensitive',
    { tag: ['@regression', '@P2'] },
    async ({ searchPage }) => {
      const { term, expected } = searchTerms.caseInsensitive;
      await searchPage.searchFor(term);
      expect((await searchPage.productTitles()).sort()).toEqual([...expected].sort());
    },
  );

  test(
    'TC_SRCH_003 - Partial word returns the single matching product',
    { tag: ['@regression', '@P2'] },
    async ({ searchPage }) => {
      const { term, expected } = searchTerms.singleResult;
      await searchPage.searchFor(term);
      expect(await searchPage.productTitles()).toEqual([...expected]);
    },
  );

  test(
    'TC_SRCH_004 - Search with no matches tells the user nothing was found',
    {
      tag: ['@regression', '@P2'],
    },
    async ({ searchPage }) => {
      await searchPage.searchFor(searchTerms.noResults);
      await expect(searchPage.productCards()).toHaveCount(0);
      await expect(searchPage.noResultsMessage).toHaveText(`No results found for ${searchTerms.noResults}`, {
        useInnerText: true,
      });
    },
  );

  test(
    'TC_SRCH_005 - Script in the search term is shown as text, not executed',
    { tag: ['@regression', '@P1', '@security'] },
    async ({ searchPage, page }) => {
      let dialogOpened = false;
      page.on('dialog', async (dialog) => {
        dialogOpened = true;
        await dialog.dismiss();
      });
      await searchPage.searchFor(searchTerms.specialCharacters);
      await expect(searchPage.keyword).toContainText(`Showing results for ${searchTerms.specialCharacters}`);
      expect(dialogOpened, 'an alert() dialog was triggered – possible XSS').toBe(false);
    },
  );

  test(
    'TC_SRCH_006 - Sold-out products still appear in search results',
    { tag: ['@regression', '@P3'] },
    async ({ searchPage }) => {
      await searchPage.searchFor('sandals');
      expect((await searchPage.productTitles()).sort()).toEqual(['Bronze sandals', 'White sandals']);
      await expect(searchPage.productCard('White sandals').soldOutBadge).toBeVisible();
    },
  );

  test(
    'TC_SRCH_007 - Empty search does not error',
    { tag: ['@regression', '@P3'] },
    async ({ searchPage }) => {
      const response = await searchPage.searchFor('');
      expect(response?.status()).toBe(200);
      await expect(searchPage.heading).toBeVisible();
    },
  );
});
