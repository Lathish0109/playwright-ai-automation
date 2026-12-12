import { test, expect } from '../../src/fixtures/test-fixtures';
import { requestWithRetry } from '../../src/utils/rateLimit';

test.describe('Content pages', { tag: '@content' }, () => {
  test(
    'TC_CONT_001 - Blog lists posts and a post opens',
    { tag: ['@regression', '@P3'] },
    async ({ blogPage, page }) => {
      await blogPage.open();
      await expect(page).toHaveTitle('News – Sauce Demo');
      await expect(blogPage.articles).not.toHaveCount(0);
      await blogPage.articleLink('First Post').click();
      await expect(page).toHaveURL(/\/blogs\/news\/.*first-post/);
      await expect(page.getByRole('heading', { name: 'First Post' })).toBeVisible();
    },
  );

  test(
    'TC_CONT_002 - About Us page shows store information',
    { tag: ['@regression', '@P3'] },
    async ({ aboutPage }) => {
      await aboutPage.open();
      await expect(aboutPage.heading).toHaveText('About Us');
      await expect(aboutPage.body).toContainText('Sauce');
    },
  );

  test(
    'TC_CONT_003 - Blog RSS feed is valid Atom XML',
    { tag: ['@regression', '@P4'] },
    async ({ request }) => {
      const response = await requestWithRetry(() => request.get('/blogs/news.atom'));
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toMatch(/xml/);
      expect(await response.text()).toContain('<feed');
    },
  );
});
