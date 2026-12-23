// practicePick.js — practice picks: adding practices to the deck during a run
// (David, 22 Dec 2026, tasks/plan-draft.md). Pure functions.
//
// After some rooms (steps marked `practicePick` in lotTypes.js) the player is
// offered PICK_OFFER_COUNT practices and may take one, or none. A practice
// taken stays in the deck for the rest of this run. A fuller notebook also
// gives extra picks at the door, before step 1.
//
// While a pick is open, state.pick is { offers: [card ids] }; else it is null.
//
// What is offered is drawn with its own generator, like the shop (shop.js),
// so the lot's random numbers are untouched. Walking on without choosing
// counts as taking none, so a run that ignores picks plays exactly as if
// there were none.

import { PRACTICES, OPEN_PICK_IDS } from '../content/content.js';
import { LOT_TYPES } from '../content/lotTypes.js';
import { TOOL_MONITORS } from '../content/toolMonitors.js';
import { PICK_OFFER_COUNT, EXTRA_PICKS_AT } from '../content/balance.js';
import { normalizeSeed, shuffle } from './rng.js';
import { conditionMet } from './resolve.js';
import { addLog, checkRunning } from './runState.js';

// Any fixed number works; it differs from the other generators' constants.
const PICK_SEED_MIX = 0x9E6C63D1;
// Keeps the draws after a room apart from the draws at the door.
const AFTER_ROOM_DRAWS = 100;

// How many extra picks before step 1 a notebook of this size earns.
export function extraPicks(notebookCount) {
  return EXTRA_PICKS_AT.filter(needed => notebookCount >= needed).length;
}

// The pattern a room's tool feeds in this step when it drifts, or null.
function driftPatternOf(step) {
  if (step.driftPattern !== undefined) return step.driftPattern;
  return TOOL_MONITORS[step.room]?.pattern ?? null;
}

// True if the lot carries a risk of this pattern while it is in step
// `stepIndex`: an earlier step (or the start) put it there and no step since
// has turned it into yield loss, or this step or its tool's drift adds it.
function riskIsPresent(lotType, pattern, stepIndex) {
  let present = pattern in lotType.startRisks;
  for (let i = 0; i <= stepIndex; i++) {
    const justBitten = i > 0 && lotType.route[i - 1].realizes.includes(pattern);
    if (justBitten) present = false;
    if (pattern in lotType.route[i].adds) present = true;
  }
  return present || driftPatternOf(lotType.route[stepIndex]) === pattern;
}

// The first step from `fromIndex` on where this practice lowers a risk that
// is really there and still going to bite, or -1 if there is none. This keeps
// useless cards out of the offers, e.g. chamber seasoning on NMOS, which has
// no depth variation to reduce.
export function firstHelpfulStep(state, card, fromIndex) {
  const lotType = LOT_TYPES[state.lotTypeId];
  const helpsWith = card.effects
    .filter(effect => effect.op === 'defectMult' && effect.mult < 1 && conditionMet(state, effect.when))
    .map(effect => effect.pattern);
  return lotType.route.findIndex((step, index) => {
    if (index < fromIndex || step.room !== card.room) return false;
    return helpsWith.some(pattern => riskIsPresent(lotType, pattern, index)
      && lotType.route.slice(index).some(later => later.realizes.includes(pattern)));
  });
}

// Every practice that could be offered now, in content order: open to this
// player, not in the deck yet, playable with what the lot has, and useful in
// a room still ahead.
export function pickCandidates(state) {
  return PRACTICES.filter(card => {
    const open = OPEN_PICK_IDS.includes(card.id) || state.unlocked.includes(card.id);
    return open && !state.deck.includes(card.id) && conditionMet(state, card.when)
      && firstHelpfulStep(state, card, state.stepIndex) !== -1;
  }).map(card => card.id);
}

// Opens a pick: draws its offers. `drawNumber` makes each pick of a run
// different. With nothing left to offer, no pick opens.
function openPick(state, drawNumber) {
  const start = normalizeSeed((((state.seed ^ PICK_SEED_MIX) >>> 0) + drawNumber) >>> 0);
  const candidates = pickCandidates(state);
  const drawn = shuffle(start, candidates).value.slice(0, PICK_OFFER_COUNT);
  const offers = candidates.filter(id => drawn.includes(id));   // back in content order
  return { ...state, pick: offers.length > 0 ? { offers } : null };
}

// At the door: opens the next extra pick, if the player has one left.
export function openDoorPick(state) {
  if (state.extraPicksLeft === 0) return { ...state, pick: null };
  return openPick(state, state.extraPicksLeft);
}

// After a room (called from run.js resolveStep, once the lot has moved on).
export function openPickAfterRoom(state, step) {
  if (!step.practicePick) return state;
  return openPick(state, AFTER_ROOM_DRAWS + state.stepIndex);
}

// The player takes one of the offered practices, or none (`cardId` = null).
// At the door this opens the next extra pick, if there is one.
export function takePractice(state, cardId) {
  checkRunning(state, 'takePractice');
  if (state.pick === null) throw new Error('takePractice: no practice pick is open');
  if (cardId !== null && !state.pick.offers.includes(cardId)) {
    throw new Error(`takePractice: ${cardId} is not offered (offers: ${state.pick.offers.join(', ')})`);
  }
  const deck = cardId === null ? state.deck : [...state.deck, cardId];
  let next = { ...state, deck, pick: null };
  const atTheDoor = state.corridor === null;
  if (atTheDoor) next = openDoorPick({ ...next, extraPicksLeft: state.extraPicksLeft - 1 });
  return addLog(next, `  practice pick: ${cardId ?? 'none'}`);
}
