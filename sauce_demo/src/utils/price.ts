/**
 * Converts a displayed price such as "£1,234.50" or "Total £60.00" into a number (1234.5 / 60).
 */
export function parsePrice(text: string | null | undefined): number {
  const match = (text ?? '').replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  if (!match) throw new Error(`No price found in text: "${text}"`);
  return Number(match[0]);
}

/** Formats a number the way the store displays it, e.g. 55 -> "£55.00". */
export function formatPrice(value: number): string {
  return `£${value.toFixed(2)}`;
}

/** Rounds to 2 decimals to avoid floating point noise in money comparisons. */
export function money(value: number): number {
  return Math.round(value * 100) / 100;
}
