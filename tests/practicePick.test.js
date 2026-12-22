// practicePick.test.js — checks practice picks (src/engine/practicePick.js),
// their screen data (src/ui/pickView.js) and their place in the save.
// Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createRun, enterStep, resolveStep, walkCorridor, takePractice, legalCards, scrapLot, starterDeck,
} from '../src/engine/run.js';
import { extraPicks, pickCandidates, firstHelpfulStep } from '../src/engine/practicePick.js';
import { unlockedIds } from '../src/engine/notebook.js';
import { PRACTICES, FAILURE_MODES, OPEN_PICK_IDS, STARTER_IDS } from '../src/content/content.js';
import { LOT_TYPES } from '../src/content/lotTypes.js';
import { PICK_OFFER_COUNT } from '../src/content/balance.js';
import { pickView } from '../src/ui/pickView.js';
import { mapView } from '../src/ui/view.js';
import { saveRun, loadRun, replayRun, applyAction } from '../src/ui/storage.js';

const SEED = 123456;
const EVERYTHING = unlockedIds({ version: 1, entries: FAILURE_MODES.map(mode => ({ id: mode.id, seed: 1 })) });
const card = id => PRACTICES.find(entry => entry.id === id);
const newRun = (changes = {}) => createRun({ seed: SEED, ...changes });

// Walks a run to the end. `answer(state)` says what to take at each open
// pick; without it the picks are walked past.
function playThrough(state, answer = null) {
  let current = state;
  while (current.status === 'running') {
    while (answer && current.pick !== null) current = takePractice(current, answer(current));
    if (current.corridor !== null) current = walkCorridor(current, null);
    current = resolveStep(enterStep(current));
  }
  return current;
}

test('picks open after steps 1, 2 and 4 on the Cu line, and 1, 3 and 6 on NMOS', () => {
  for (const [lotTypeId, expected] of [['cuLine', [1, 2, 4]], ['nmos', [1, 3, 6]]]) {
    const after = [];
    playThrough(newRun({ lotTypeId }), state => { after.push(state.stepIndex); return null; });
    assert.deepEqual(after, expected, lotTypeId);
  }
});

test('open practices exist, are not in the starter deck, and an unlock is not needed for them', () => {
  for (const id of OPEN_PICK_IDS) {
    assert.ok(card(id), id);
    assert.ok(!STARTER_IDS.includes(id), `${id} is already a starter card`);
  }
});

test('every offer is open to the player, new to the deck, and helps in a room still ahead', () => {
  for (const lotTypeId of Object.keys(LOT_TYPES)) {
    for (const unlocked of [[], EVERYTHING]) {
      for (let seed = SEED; seed < SEED + 30; seed++) {
        playThrough(createRun({ seed, lotTypeId, unlocked, extraPicks: 2 }), state => {
          const where = `${lotTypeId}, seed ${seed}, before step ${state.stepIndex + 1}`;
          const { offers } = state.pick;
          assert.ok(offers.length >= 1 && offers.length <= PICK_OFFER_COUNT, where);
          assert.equal(new Set(offers).size, offers.length, `repeat: ${where}`);
          for (const id of offers) {
            assert.ok(OPEN_PICK_IDS.includes(id) || unlocked.includes(id), `${id} is locked: ${where}`);
            assert.ok(!state.deck.includes(id), `${id} is in the deck: ${where}`);
            const step = firstHelpfulStep(state, card(id), state.stepIndex);
            assert.ok(step >= state.stepIndex, `${id} is too late: ${where}`);
            assert.equal(LOT_TYPES[lotTypeId].route[step].room, card(id).room, `${id}: ${where}`);
          }
          return offers[seed % offers.length];
        });
      }
    }
  }
});

test('a practice that would do nothing on this lot is never a candidate', () => {
  const candidates = lotTypeId => pickCandidates(newRun({ lotTypeId, unlocked: EVERYTHING }));
  // NMOS has no depth variation and no copper fill to void.
  for (const id of ['chamberSeasoning', 'etchStopLayer', 'ionizedSeed']) {
    assert.ok(!candidates('nmos').includes(id), `${id} on NMOS`);
    assert.ok(candidates('cuLine').includes(id), `${id} on the Cu line`);
  }
  // Needs equipment the lot doesn't have.
  assert.ok(!candidates('cuLine').includes('endpointEtch'));
  // Voids are set at step 6, so ionized seed helps there, not at step 2.
  assert.equal(firstHelpfulStep(newRun(), card('ionizedSeed'), 0), 5);
});

test('a practice taken is in the hand when the lot reaches its room, for this run only', () => {
  let state = resolveStep(enterStep(newRun({ deck: [] })));
  state = { ...state, pick: { offers: ['sendAheadWafer'] } };
  state = takePractice(state, 'sendAheadWafer');
  assert.equal(state.pick, null);
  while (state.stepIndex < 2) state = resolveStep(enterStep(walkCorridor(state, null)));
  state = enterStep(walkCorridor(state, null));   // step 3, litho
  assert.deepEqual(legalCards(state), ['sendAheadWafer']);
  assert.deepEqual(newRun().deck, starterDeck(), 'the next run starts from the starter deck');
});

test('taking none, or walking past, plays exactly like a run without picks', () => {
  const past = playThrough(newRun());
  const none = playThrough(newRun({ extraPicks: 2 }), () => null);
  for (const field of ['lot', 'cash', 'cycleTime', 'rngState', 'tools', 'deck', 'status']) {
    assert.deepEqual(none[field], past[field], field);
  }
});

test('same seed, same offers; the lot\'s own dice are untouched', () => {
  const offersOf = seed => {
    const seen = [];
    playThrough(createRun({ seed }), state => { seen.push(state.pick.offers.join()); return null; });
    return seen;
  };
  assert.deepEqual(offersOf(SEED), offersOf(SEED));
  const different = new Set(Array.from({ length: 10 }, (_, i) => offersOf(SEED + i).join('|')));
  assert.ok(different.size > 1, 'the seed changes the offers');
});

test('only an offered practice can be taken, once, and only while a pick is open', () => {
  const atPick = resolveStep(enterStep(newRun()));
  assert.throws(() => takePractice(atPick, 'dummyFill'), /not offered/);
  const taken = takePractice(atPick, atPick.pick.offers[0]);
  assert.throws(() => takePractice(taken, atPick.pick.offers[1]), /no practice pick is open/);
  assert.equal(scrapLot(atPick).pick, null);
});

test('a fuller notebook earns extra picks before step 1: one at 3 entries, two at 6', () => {
  assert.deepEqual([0, 2, 3, 5, 6, 20].map(extraPicks), [0, 0, 1, 1, 2, 2]);
  assert.equal(newRun().pick, null, 'a new player starts with none');
  let state = newRun({ extraPicks: 2 });
  assert.equal(mapView(state).goText, 'Make your 2 extra practice picks, then step 1');
  const [first] = state.pick.offers;
  state = takePractice(state, first);
  assert.equal(mapView(state).goText, 'Make your 1 extra practice pick, then step 1');
  assert.ok(!state.pick.offers.includes(first), 'the second pick offers what is left');
  state = takePractice(state, null);
  assert.equal(state.pick, null);
  assert.equal(mapView(state).goText, 'Enter step 1: Wet clean');
  assert.deepEqual(state.deck, [...starterDeck(), first]);
});

test('pickView: cost, effects, where it first helps, and the deck so far', () => {
  const state = { ...resolveStep(enterStep(newRun())), pick: { offers: ['ionizedSeed'] } };
  const view = pickView(state);
  assert.equal(view.whereText, 'After step 1: Wet clean');
  const [offer] = view.offers;
  assert.equal(offer.minutes, 9);
  assert.equal(offer.cash, 90);
  assert.equal(offer.roomName, 'Deposition');
  assert.equal(offer.helpsText, 'First helps at step 6: Deposition (barrier + seed)');
  assert.ok(offer.tradeoff && offer.effectsText.includes('void ×0.6'));
  assert.ok(view.deckLines.includes('Plating: none yet'));
  assert.ok(pickView(newRun({ extraPicks: 1 })).whereText.endsWith('1 extra practice pick'));
});

test('a save made in the middle of the picks resumes exactly there', () => {
  const store = {};
  const storage = { getItem: key => store[key] ?? null, setItem: (key, value) => { store[key] = value; }, removeItem: key => { delete store[key]; } };
  let state = newRun({ unlocked: EVERYTHING, extraPicks: 2 });
  const actions = [];
  const act = (...action) => {
    state = applyAction(state, action);
    actions.push(action);
    assert.ok(saveRun({ seed: SEED, unlocked: EVERYTHING, extraPicks: 2, actions }, storage));
    const save = loadRun(storage);
    const fresh = createRun({ seed: save.seed, unlocked: save.unlocked, extraPicks: save.extraPicks });
    assert.deepEqual(replayRun(fresh, save.actions), state, `after ${action.join(' ')} (seed ${SEED})`);
  };
  act('take', state.pick.offers[0]);
  act('take', null);
  act('enter');
  act('run');
  act('take', state.pick.offers[0]);
  act('walk', null);
});
