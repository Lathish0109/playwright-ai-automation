/**
 * Defects found by this suite. Each one is also logged in the Bug Report (Google Doc).
 * Tests covering a known defect are marked with `test.fail()` and carry the bug id
 * as an annotation, so the suite stays green while the bug is open and flags the
 * test as "unexpectedly passed" the day the bug is fixed (time to retest and close it).
 */
export const BUGS = {
  'BUG-001': 'Sold-out product can be added to the cart; it is only rejected at checkout',
  'BUG-002': 'Register page reuses element ids (first_name, last_name, email, password) on wrapper divs',
  'BUG-003': 'Product "Black heels" is served from URL handle "flower-print-jeans"',
  'BUG-004': 'Marketing opt-in checkbox is pre-ticked at checkout (UK GDPR/PECR requires opt-in)',
  'BUG-005': 'Cart quantity field is a free text input and silently ignores invalid values',
} as const;

export type BugId = keyof typeof BUGS;

/** Annotation to attach to a test: `{ annotation: bug('BUG-001') }`. */
export const bug = (id: BugId) => ({ type: 'issue', description: `${id}: ${BUGS[id]}` });
