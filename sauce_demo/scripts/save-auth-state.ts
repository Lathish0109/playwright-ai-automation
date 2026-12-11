/**
 * One-time manual login helper.
 *
 * The store protects Login and Register with hCaptcha, which automated tests must not bypass.
 * Run `npm run auth:save`: a Chrome window opens on the login page with your credentials
 * pre-filled (from .env). Solve the captcha if one appears and click "Sign In".
 * Once you land on /account, the session is saved to .auth/customer.json and the
 * @auth tests reuse it until it expires.
 */
import { chromium } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const BASE_URL = process.env.BASE_URL ?? 'https://sauce-demo.myshopify.com';
const AUTH_FILE = path.resolve(__dirname, '../.auth/customer.json');

async function main() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${BASE_URL}/account/login`);

  if (process.env.CUSTOMER_EMAIL) await page.locator('#customer_email').fill(process.env.CUSTOMER_EMAIL);
  if (process.env.CUSTOMER_PASSWORD)
    await page.locator('#customer_password').fill(process.env.CUSTOMER_PASSWORD);

  console.log('\n👉 Complete the login in the browser window (solve the captcha if shown, then Sign In).');
  console.log('   Waiting up to 5 minutes for the account page...\n');

  await page.waitForURL(/\/account(?!\/login|\/register)/, { timeout: 5 * 60_000 });
  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
  await context.storageState({ path: AUTH_FILE });
  console.log(`✅ Session saved to ${AUTH_FILE}`);
  await browser.close();
}

main().catch((error) => {
  console.error('❌ Could not save the login session:', error.message);
  process.exit(1);
});
