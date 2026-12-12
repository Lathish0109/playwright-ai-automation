import type { APIResponse, Page, Response } from '@playwright/test';

/**
 * The Shopify store answers HTTP 429 when it receives too many requests.
 * Retry-After is sometimes missing or too short for the block to clear, so we wait
 * for whichever is longer: the store's value or our own growing delay.
 */
const BACKOFF_SECONDS = [15, 30, 60, 60];
const MAX_WAIT_SECONDS = 65;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function withBackoff<T extends Response | APIResponse | null>(
  what: string,
  call: () => Promise<T>,
): Promise<T> {
  const seen: string[] = [];
  for (let attempt = 0; ; attempt++) {
    const response = await call();
    if (response?.status() !== 429) return response;
    const retryAfter = response.headers()['retry-after'];
    seen.push(retryAfter ?? 'none');
    if (attempt >= BACKOFF_SECONDS.length) {
      throw new Error(
        `Rate limited by the store (HTTP 429), not a site defect: ${what}. ` +
          `Gave up after ${attempt + 1} attempts; Retry-After values: ${seen.join(', ')}`,
      );
    }
    const wait = Math.max(Number(retryAfter) || 0, BACKOFF_SECONDS[attempt]);
    await sleep(Math.min(wait, MAX_WAIT_SECONDS) * 1000);
  }
}

/** Opens a page, waiting and retrying if the store throttles us. */
export function gotoWithRetry(page: Page, url: string): Promise<Response | null> {
  return withBackoff(url, () => page.goto(url, { waitUntil: 'domcontentloaded' }));
}

/** Same for API calls made through Playwright's request context. */
export function requestWithRetry(call: () => Promise<APIResponse>): Promise<APIResponse> {
  return withBackoff('API request', call);
}
