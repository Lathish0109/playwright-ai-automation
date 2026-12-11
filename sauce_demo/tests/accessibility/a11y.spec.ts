import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../../src/fixtures/test-fixtures';
import { gotoWithRetry } from '../../src/utils/rateLimit';

/**
 * Automated WCAG 2.1 A/AA scan with axe-core. Only "critical" violations fail the test;
 * every violation is attached to the HTML report for review.
 */
const pages = [
  { id: 'TC_A11Y_001', name: 'Home', path: '/' },
  { id: 'TC_A11Y_002', name: 'Catalog', path: '/collections/all' },
  { id: 'TC_A11Y_003', name: 'Product', path: '/products/noir-jacket' },
  { id: 'TC_A11Y_004', name: 'Cart', path: '/cart' },
  { id: 'TC_A11Y_005', name: 'Login', path: '/account/login' },
];

test.describe('Accessibility (axe-core)', { tag: '@a11y' }, () => {
  for (const target of pages) {
    test(
      `${target.id} - ${target.name} page has no critical accessibility violations`,
      {
        tag: ['@regression', '@P3'],
      },
      async ({ page }, testInfo) => {
        await gotoWithRetry(page, target.path);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .exclude('iframe')
          .analyze();

        const summary = results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          help: v.help,
          nodes: v.nodes.length,
        }));
        await testInfo.attach('axe-violations.json', {
          body: JSON.stringify(summary, null, 2),
          contentType: 'application/json',
        });

        const critical = results.violations.filter((v) => v.impact === 'critical');
        expect(critical.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
      },
    );
  }
});
