// pickPage.js — draws the practice pick screen from the display data made by
// pickView.js. No game logic here. Text is always set with textContent.

import { el, panel } from './dom.js';
import { actionButton, costText, showFromTop } from './render.js';

// One practice on offer: what it is, what it costs and does, where it first
// helps, and a button to take it.
function drawOffer(offer, actions) {
  const box = el('li', 'card shop-item pick-offer');
  const top = el('div', 'card-top');
  top.append(el('span', 'card-name', offer.name), el('span', 'card-cost', costText(offer)));
  box.append(top, el('span', 'shop-kind', offer.roomName));
  box.append(el('span', 'card-summary', offer.tradeoff));
  box.append(el('span', 'card-effects', offer.effectsText));
  box.append(el('span', 'shop-next', offer.helpsText));
  const take = actionButton('Take this practice', 'take-button', () => actions.onTake(offer.id));
  take.setAttribute('aria-label', `Take ${offer.name}`);
  box.append(take);
  return box;
}

// Draws the screen. `actions` holds onTake(cardId), with null for none.
export function renderPick(container, view, actions) {
  const header = el('header', 'room-band map-band');
  header.append(el('h1', 'room-name', 'Pick a practice'), el('p', 'room-step', view.whereText));
  const facts = el('p', 'room-facts');
  facts.append(el('span', 'seed', `Seed ${view.seed}`), el('span', 'cash', `Cash ${view.cash}`));
  header.append(facts);

  const box = panel('On offer', 'pick-panel');
  box.append(el('p', 'outcome-text', view.text));
  const list = el('ul', 'shop-list');
  list.setAttribute('role', 'list');
  for (const offer of view.offers) list.append(drawOffer(offer, actions));
  box.append(list, actionButton('Take none', 'take-none-button secondary-button', () => actions.onTake(null)));

  const deck = panel('Your deck for the rooms ahead', 'deck-panel');
  for (const line of view.deckLines) deck.append(el('p', 'map-key', line));
  container.replaceChildren(header, box, deck);
  showFromTop(container);
}
