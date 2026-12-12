import type { APIResponse, Page, Response } from '@playwright/test';

const MAX_ATTEMPTS = 3;
const MAX_WAIT_SECONDS = 65; // the store asks for up to 60 seconds

function retryAfterSeconds(headers: Record<string, string>): number {
  const value = Number(headers['retry-after']);
  return Number.isFinite(value) && value > 0 ? Math.min(value, MAX_WAIT_SECONDS) : 10;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The Shopify store answers HTTP 429 when it receives too many requests.
 * This navigates and, if throttled, waits for the Retry-After period and tries again.
 */
export async function gotoWithRetry(page: Page, url: string): Promise<Response | null> {
  let response: Response | null = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    response = await page.goto(url, { waitUntil: 'domcontentloaded' });
    if (response?.status() !== 429) return response;
    await sleep(retryAfterSeconds(response.headers()) * 1000);
  }
  throw new Error(`Still rate limited (HTTP 429) after ${MAX_ATTEMPTS} attempts: ${url}`);
}

/** Same idea for API calls made through Playwright's request context. */
export async function requestWithRetry(call: () => Promise<APIResponse>): Promise<APIResponse> {
  let response = await call();
  for (let attempt = 2; attempt <= MAX_ATTEMPTS && response.status() === 429; attempt++) {
    await sleep(retryAfterSeconds(response.headers()) * 1000);
    response = await call();
  }
  return response;
}
