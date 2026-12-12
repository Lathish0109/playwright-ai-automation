# Sauce Demo – Playwright + TypeScript Automation

End-to-end test automation for the [Sauce Demo Shopify store](https://sauce-demo.myshopify.com), covering browsing, search, cart, account, **checkout with real test orders**, the storefront API and accessibility.

**79 test cases · 71 automated · 5 defects found**: see [docs/](docs/).

## Highlights
- **Page Object Model** with reusable components (Header, Footer, ProductCard) and typed custom fixtures
- **Full checkout automation**, including Shopify's PCI card iframes and the Test Payment Gateway (approved, declined and gateway-error paths)
- **API-assisted tests:** the cart is filled through Shopify's cart API (sharing cookies with the browser) so UI tests stay fast and focused
- **Rate-limit aware:** navigation and API helpers back off on HTTP 429 using `Retry-After`
- **Known-bug tracking in code:** tests for open defects use `test.fail()` plus a bug ID annotation, so the suite stays green and flags a fix automatically
- **Accessibility:** axe-core WCAG 2.1 AA scans
- **CI:** GitHub Actions runs smoke tests on PRs and full regression nightly, and uploads the HTML report

## QA documents
| Document | Live version | Copy in this repo |
|---|---|---|
| Test cases (scenarios, cases, traceability, summary) | [Google Sheet](https://docs.google.com/spreadsheets/d/1r71psnIsAPH98EdfN-u4YGYgBJXY8goedEBuEpl7fXs/edit) | [Sauce_Demo_Test_Cases.xlsx](docs/Sauce_Demo_Test_Cases.xlsx) |
| Bug report (5 defects with evidence) | [Google Doc](https://docs.google.com/document/d/18vTFpfAT5vZPsrCvmVHAnpN63mvZXnMTPteiuDiyGHs/edit) | [Sauce_Demo_Bug_Report.docx](docs/Sauce_Demo_Bug_Report.docx) |
| Test plan | - | [test-plan.md](docs/test-plan.md) |

The Google files are the maintained versions; the repo copies are snapshots taken at each release.

## Project structure
```
sauce_demo/
├── docs/                      Test plan, test cases (xlsx → Google Sheets), bug report (docx → Google Docs), bug evidence
├── scripts/save-auth-state.ts One-time manual login (hCaptcha) that saves a session for @auth tests
├── src/
│   ├── api/StorefrontApi.ts   /products.json, /cart/*.js client
│   ├── components/            Header, Footer, ProductCard
│   ├── fixtures/              Custom fixtures (page objects + api)
│   ├── pages/                 BasePage, Home, Catalog, Product, Cart, Search, Login, Register, Account, Content, Checkout
│   ├── test-data/             Product catalogue, test cards, search terms
│   └── utils/                 Price parsing, data generators (Faker), rate-limit helpers, known bugs
├── tests/
│   ├── ui/                    navigation, catalog, product, cart, search, account, checkout, content
│   ├── api/                   storefront API
│   └── accessibility/         axe-core scans
└── playwright.config.ts
```

## Getting started
```bash
cd sauce_demo
npm ci
npx playwright install chromium
cp .env.example .env        # optional: BASE_URL, CUSTOMER_EMAIL, CUSTOMER_PASSWORD
```

## Running tests
| Command | What it runs |
|---|---|
| `npm test` | Full suite |
| `npm run test:smoke` | `@smoke`: critical purchase path |
| `npm run test:regression` | `@regression` |
| `npm run test:e2e` | Full order placement journeys |
| `npm run test:api` | Storefront API tests |
| `npx playwright test --grep @checkout` | Any module tag: `@cart`, `@search`, `@account`, `@a11y`, … |
| `npx playwright test --grep TC_CART_003` | A single test case by ID |
| `npm run test:headed` | Watch the browser |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | TypeScript check |

### Logged-in tests (`@auth`)
Login is protected by hCaptcha, which automation must not bypass. Run this once:
```bash
npm run auth:save
```
A Chrome window opens on the login page. Log in (solve the captcha if asked) and the session is saved to `.auth/customer.json` (git-ignored). The `@auth` tests use it; without it, they skip.

## Conventions
- Each test title starts with its **TC ID** (e.g. `TC_CART_003 - …`), matching the Test Cases sheet
- Tags: module (`@cart`), suite (`@smoke` / `@regression` / `@e2e`), priority (`@P1`–`@P4`), `@bug` for known defects
- Locators live only in page objects; assertions live only in tests
- No fixed waits: Playwright auto-waiting and web-first assertions only
- Test data: fixed catalogue in JSON; generated people and emails with Faker (`@example.com`, never real inboxes)

## Test results (11 Dec 2026)
64 passed · 5 failing as expected on open bugs · 2 blocked (need a saved login) · 8 manual cases.
Defects: [docs/Sauce_Demo_Bug_Report.docx](docs/Sauce_Demo_Bug_Report.docx)
