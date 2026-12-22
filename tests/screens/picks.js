// picks.js — a helper for the screen tests. Not a test file itself.
//
// After some rooms, Continue opens a practice pick before the corridor
// (src/engine/practicePick.js). Tests about something else take none, which
// plays exactly like a run without picks.

export const DOUBLE_CLICK_WINDOW_MS = 600;   // a little more than Chrome's 500 ms

// Presses "Continue to the corridor" and answers a practice pick, if one
// opens, with "Take none". `press` is the spec's own press function.
export async function continueToCorridor(page, press) {
  await press(page, page.getByRole('button', { name: 'Continue to the corridor' }));
  const takeNone = page.locator('.take-none-button');
  if (await takeNone.count() === 0) return;
  await page.waitForTimeout(DOUBLE_CLICK_WINDOW_MS);   // a fresh tap, not a double one
  await press(page, takeNone);
  await page.waitForTimeout(DOUBLE_CLICK_WINDOW_MS);
}
