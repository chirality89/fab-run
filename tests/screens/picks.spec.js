// picks.spec.js — screen tests for practice picks, in a real browser.
// Run with: npm run screens   (needs npm install once; see CLAUDE.md §11)
//
// Seed 123456 offers Low-current start after step 1. If content changes move
// the offers, print them with createRun and pick a new seed.

import { test, expect } from '@playwright/test';
import { continueToCorridor, DOUBLE_CLICK_WINDOW_MS } from './picks.js';
import { FAILURE_MODES } from '../../src/content/content.js';

const SEED = 123456;
const PAGE = `/?seed=${SEED}`;
const PLATING_STEP = 7;

// A tap that always counts as a fresh one, never as half of a double tap.
async function press(page, locator) {
  await page.waitForTimeout(DOUBLE_CLICK_WINDOW_MS);
  if (test.info().project.use.hasTouch) await locator.tap();
  else await locator.click();
}

function watchForErrors(page) {
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(String(error)));
  return errors;
}

// Saves a full-page screenshot and checks nothing scrolls sideways.
async function screenshot(page, name) {
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width, `page width (seed ${SEED})`).toBe(page.viewportSize().width);
  await page.screenshot({ path: `screenshots/${test.info().project.name}/${name}.png`, fullPage: true });
}

const title = page => page.locator('.room-name');
const goButton = page => page.locator('.go-button');
const button = (page, name) => page.getByRole('button', { name });

// Runs step 1 with nothing played and opens the pick after it.
async function walkToFirstPick(page) {
  await page.goto(PAGE);
  await press(page, goButton(page));
  await press(page, page.locator('.run-button'));
  await press(page, button(page, 'Continue to the corridor'));
  await expect(title(page)).toHaveText('Pick a practice');
}

test('after step 1 three practices are on offer; one taken is dealt in its room', async ({ page }) => {
  test.slow();   // walks seven rooms
  const errors = watchForErrors(page);
  await walkToFirstPick(page);
  await expect(page.locator('.pick-offer')).toHaveCount(3);
  await expect(page.locator('.deck-panel')).toContainText('Plating: none yet');
  const box = await page.locator('.take-button').first().boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  await screenshot(page, '32-practice-pick');

  await press(page, button(page, 'Take Low-current start step'));
  await expect(title(page)).toHaveText('Floor plan');
  await press(page, goButton(page));
  for (let step = 2; step < PLATING_STEP; step++) {
    await press(page, page.locator('.run-button'));
    await continueToCorridor(page, press);
    await press(page, goButton(page));
  }
  await expect(title(page)).toHaveText('Plating');
  await expect(page.locator('.hand .card-name')).toHaveText('Low-current start step');
  await screenshot(page, '25-plating-picked-card');
  expect(errors, `console errors (seed ${SEED})`).toEqual([]);
});

test('Take none goes on to the corridor, and a reload keeps what was picked', async ({ page }) => {
  await walkToFirstPick(page);
  await press(page, button(page, 'Take none'));
  await expect(title(page)).toHaveText('Floor plan');
  await page.reload();
  await expect(title(page)).toHaveText('Floor plan');
  await expect(page.locator('.stop-button').first()).toBeVisible();   // in the corridor, no pick again
});

test('a full notebook gives two extra picks before step 1; a reload keeps the place', async ({ page }) => {
  const errors = watchForErrors(page);
  const notebook = { version: 1, entries: FAILURE_MODES.map(mode => ({ id: mode.id, seed: 1 })) };
  await page.addInitScript(saved => localStorage.setItem('fabrun.notebook', JSON.stringify(saved)), notebook);
  await page.goto(PAGE);
  await expect(goButton(page)).toHaveText('Make your 2 extra practice picks, then step 1');
  await press(page, goButton(page));
  await expect(page.locator('.room-step')).toHaveText('Before step 1: your notebook gives you 2 extra practice picks');
  await screenshot(page, '33-extra-pick');
  await press(page, page.locator('.take-button').first());
  await expect(page.locator('.room-step')).toHaveText('Before step 1: your notebook gives you 1 extra practice pick');
  await page.reload();
  await expect(page.locator('.room-step')).toHaveText('Before step 1: your notebook gives you 1 extra practice pick');
  await press(page, page.locator('.take-button').first());
  await expect(goButton(page)).toHaveText('Enter step 1: Wet clean');
  expect(errors, `console errors (seed ${SEED})`).toEqual([]);
});
