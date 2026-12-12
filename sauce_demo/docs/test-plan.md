# Test Plan – Sauce Demo Storefront

| | |
|---|---|
| **Application** | https://sauce-demo.myshopify.com (Shopify storefront, "Simple" theme) |
| **Version / date** | Cycle 1 – 11 Dec 2026 |
| **Author** | Lathish (QA) |
| **Test cases** | [Sauce_Demo_Test_Cases.xlsx](Sauce_Demo_Test_Cases.xlsx) · [Google Sheet](https://docs.google.com/spreadsheets/d/1r71psnIsAPH98EdfN-u4YGYgBJXY8goedEBuEpl7fXs/edit) |
| **Defects** | [Sauce_Demo_Bug_Report.docx](Sauce_Demo_Bug_Report.docx) · [Google Doc](https://docs.google.com/document/d/18vTFpfAT5vZPsrCvmVHAnpN63mvZXnMTPteiuDiyGHs/edit) |

## 1. Objective
Verify that a shopper can browse, search, manage a cart and place an order on the Sauce Demo store, and build a maintainable Playwright + TypeScript regression suite that runs on every change and nightly.

## 2. Scope

**In scope**

| Area | What is covered |
|---|---|
| Navigation & layout | Header, left menu, footer, breadcrumb, logo, 404 page |
| Home & catalog | Featured products, full product list, prices, "Sold Out" badges, images |
| Product page | Details, Size/Color variants, sold-out state, add to cart |
| Cart | Add, update, remove, totals, merge, persistence, boundary/invalid quantity |
| Search | Results, case, partial match, no results, empty search, script injection |
| Account | Login/Register UI, browser validation, password-reset toggle, access control, logged-in area |
| Checkout | Validation, shipping cost, discount code, **test orders** (approved / declined / gateway error), consent checkbox |
| Content | Blog, About Us, RSS feed |
| API | `/products.json`, `/products/{handle}.json`, `/cart/*.js` |
| Accessibility | axe-core WCAG 2.1 A/AA scan of 5 key pages |

**Out of scope:** Shopify admin, real payments, email delivery, load/performance testing, browsers other than Chrome, mobile viewports (planned for a later cycle), third-party Sauce app widgets (Wish list / Refer a friend: manual only).

## 3. Approach
- **Exploratory session first** to map every page, form and flow. Findings shaped the page objects and test data.
- **Risk-based priority:** P1 = the purchase path (catalog → product → cart → checkout → order). Those cases are tagged `@smoke` and run on every pull request.
- **Test design techniques:** equivalence classes (valid/invalid email), boundary values (quantity 0), negative tests (declined card, unknown URL, bad discount), state transitions (empty → filled → emptied cart), security probes (script injection, access control).
- **Automation-first** with Playwright + TypeScript and the Page Object Model. Manual testing only where automation isn't possible or allowed (see constraints).
- **API-assisted setup:** tests fill the cart through Shopify's cart API, so UI tests focus on the behaviour under test and run faster.

## 4. Constraints and how they are handled
| Constraint | Handling |
|---|---|
| Login and Register forms are protected by **hCaptcha** | Not bypassed. Submissions are manual cases (TC_ACC_007/008/009/013/014). For the logged-in tests, a tester logs in once by hand with `npm run auth:save`; the saved session is reused. |
| Store **rate-limits** heavy traffic (HTTP 429) | Two workers, retries, and a navigation helper that waits for `Retry-After` and tries again. |
| Live production store with shared data | Orders use Shopify's **Test Payment Gateway** (no money moves) and `@example.com` emails (no real mail is sent). |
| Shopify checkout is hosted by Shopify | Separate `CheckoutPage` object; secure card fields are typed key by key inside their PCI iframes. |

## 5. Environment
Chrome (Playwright Chromium), desktop 1366×900, locale en-GB, Node 24, Playwright 1.66, Windows 11 locally and Ubuntu on GitHub Actions.

## 6. Entry and exit criteria
**Entry:** store reachable; test gateway enabled; framework builds (`npm run typecheck`).
**Exit:** 100% of P1 cases executed; no open Critical/High defects; every failure is either fixed or logged with a linked bug; HTML report archived.

## 7. Deliverables
Test plan (this file) · Test scenarios and test cases (Google Sheet) · Bug report (Google Doc) · Automation suite plus HTML report · CI pipeline.

## 8. Defect management
Bugs are logged in the Bug Report with ID, severity, priority, steps, expected and actual results, and screenshots. Each bug is linked to its test case. In code, the test is marked `test.fail()` with the bug ID annotation, so it flags itself when the bug is fixed.
Workflow: New → Open → In Progress → Fixed → Retest → Closed (or Reopened / Rejected / Deferred).

## 9. Risks
| Risk | Mitigation |
|---|---|
| Store content or prices change | Expected data is in `src/test-data/products.json`; the API tests catch drift early |
| Shopify checkout UI changes | Locators use roles, placeholders and accessible names, not generated ids |
| Saved login session expires | Re-run `npm run auth:save`; logged-in tests skip cleanly when no session exists |
