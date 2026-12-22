// pickView.js — display data for the practice pick screen
// (tasks/plan-draft.md). No DOM and no game rules: it only reads the state
// and the content.

import { ROOMS } from '../content/content.js';
import { LOT_TYPES } from '../content/lotTypes.js';
import { cardInRun } from '../engine/doe.js';
import { firstHelpfulStep } from '../engine/practicePick.js';
import { effectsLine } from './effectsText.js';

// "2 extra practice picks" / "1 extra practice pick".
export function extraPicksText(count) {
  return `${count} extra practice ${count === 1 ? 'pick' : 'picks'}`;
}

// One practice on offer.
function offerView(state, cardId) {
  const card = cardInRun(state, cardId);
  const helpsAt = firstHelpfulStep(state, card, state.stepIndex);
  return {
    id: card.id,
    name: card.name,
    minutes: card.cost.time ?? 0,
    cash: card.cost.cash ?? 0,
    roomName: ROOMS[card.room].name,
    tradeoff: card.tradeoff,
    effectsText: effectsLine(card.effects),
    helpsText: `First helps at step ${helpsAt + 1}: ${LOT_TYPES[state.lotTypeId].route[helpsAt].label}`,
  };
}

// The practices already in the deck for rooms still ahead, so the player can
// see what a room has before adding to it: "Etch: Timed over-etch (+20%)".
function deckLines(state) {
  const roomsAhead = LOT_TYPES[state.lotTypeId].route.slice(state.stepIndex).map(step => step.room);
  return [...new Set(roomsAhead)].map(roomId => {
    const names = state.deck.map(id => cardInRun(state, id)).filter(card => card.room === roomId).map(card => card.name);
    return `${ROOMS[roomId].name}: ${names.length > 0 ? names.join(', ') : 'none yet'}`;
  });
}

// Everything the practice pick screen shows, while a pick is open.
export function pickView(state) {
  if (state.pick === null) throw new Error('pickView: no practice pick is open');
  const atTheDoor = state.corridor === null;
  return {
    seed: state.seed,
    cash: state.cash,
    whereText: atTheDoor
      ? `Before step 1: your notebook gives you ${extraPicksText(state.extraPicksLeft)}`
      : `After step ${state.stepIndex}: ${LOT_TYPES[state.lotTypeId].route[state.stepIndex - 1].label}`,
    text: 'Take one practice for the rest of this run, or none. It will be in your hand each time the lot visits its room, and it costs its minutes and cash only when you play it.',
    offers: state.pick.offers.map(cardId => offerView(state, cardId)),
    deckLines: deckLines(state),
  };
}
