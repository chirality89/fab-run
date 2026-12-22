# Plan: make the choices matter (22 Dec 2026: stage 1 done; stages 2 to 5 wait for David's OK)

The findings below describe `main` at 77142ee, before stage 1.

## What I found

The base is sound: 296 of 296 tests pass, and a click-through of the first rooms at both sizes showed no console errors. The problem is the game on top of it. **Today the game is "PM the drifting tool", and almost nothing else moves the result.**

Smart bot, starter deck. Cu line on seeds 1-60, NMOS on seeds 1-30:

| Final yield (mean) | Cu line | NMOS |
|---|---|---|
| Do nothing | 52.4 | 48.5 |
| Side stops only, no cards at all | 67.1 | 65.9 |
| Side stops and cards | 68.6 | 69.1 |

1. **Cards add 1.5 points on the Cu line** (3.2 on NMOS). Side stops add 14.7, and 92% of the stops taken are PM/DOE.
2. **There is no hand to choose from.** On the starter deck every room has one playable card or none. The hand size of 5 never matters. There is also no way to gain a card during a run: unlocked cards simply join every later deck. The draft a deckbuilder lives on was never built.
3. **Buying equipment can't pay back.** To win at 70% yield, a Cu lot may cost at most 2,625 (6.00 x 437.5 good die). The base is 2,000 and the rooms' own time is 256. That leaves 369 for every stop and purchase, but tools cost 200 to 700. A 600-cash tool needs about 16 more points of yield to break even. The bot bought 1 item in 60 Cu runs, and ends with about 1,450 of its 1,500 cash.
4. **A new player's shop sells 3 items, and 2 do nothing useful.** Inline metrology (500 cash) reveals something no code reads. Thick resist only helps a `deepEtch` lot, which doesn't exist, and makes litho worse.
5. **The last rooms play themselves.** Plating, CMP and metrology on the Cu line have no starter card, and plating and CMP take about 10 points. Playtesters quit there.
6. **Diagnosis asks for evidence the game never shows** (all but one playtester). Residue is a right answer that unlocks nothing.

Limit of these numbers: they come from a bot with good knowledge of the route, not from people.

## Stage 1: fix what is broken (DONE, 22 Dec 2026, David: "yes, start on the small fixes")

- [x] **Events must be answered.** Continue appears only after a choice, and the engine refuses to walk on without one.
- [x] **Strip and re-expose is no longer dealt** (`NOT_DEALT_YET` in `run.js`), so DOE stops stop offering it too.
- [x] **Inline metrology and thick resist are off sale** (`NOT_SOLD_YET` in `shop.js`).
- [x] **A side stop with nothing to do is greyed out and says why.** The plan said "DOE only", but where no tool is left to PM there is no practice to DOE either. It also covers the shop: with two items gone, a new player's shop has only the gas-flow trim, so it is empty once the last etch is done. Stage 2 and 3 give the shop more to sell.
- [x] **Replay and New seed are only on the ship report.** To restart mid-run: Scrap the lot (it asks first), then Replay.
- [x] **The "full deck" bot now has the unlocked equipment too** (`tools/bot.js`).
- [x] **Docs:** CLAUDE.md §0 and two ROADMAP boxes.
- Save version 8: a run in progress from before starts fresh. The notebook is kept.

**Checks:** `npm test` 299 pass, `npm run screens` 92 pass. No hand-computed yield changed. The tests that did change listed the removed cards and items, expected Replay beside Continue, or used the thick resist as shop stock.

**`exit-check`, 100 seeds (wins; before → after):** Cu line smart starter 48 → 48, full deck 97 → 96, all 7 targets pass. NMOS smart starter 63 → 61, full deck 87 → 86 (target 90, still the one miss; stage 3).

## Stage 2: a real deck (the big one)

- [ ] **Draft: after a room, pick 1 of 3 practices** for the rooms ahead, or skip. This gives every run a build.
- [ ] **The notebook then unlocks what can appear in drafts,** instead of adding every card to every deck. DESIGN.md §8 already says this: "unlocks decide what can appear; randomness decides what does."
- [ ] **Open 8 to 10 locked standard cards to new players,** so a first draft has real options. Candidates: pre-clean, low-current start, low-pressure polish, N2 storage, send-ahead wafer, chamber seasoning.
- [ ] **Two playable cards and time for only one,** in most rooms.
- [ ] **Plating and CMP get a decision** through those cards.

## Stage 3: rebalance so PM is one good choice, not the only one

- [ ] **Move loss from drift to things cards can fix.** With no drift, a do-nothing Cu lot averages 72.2 and would ship, so drift is nearly the whole challenge. Raise the lowest starting tool health (now 38) and give the process risks some of that loss back.
- [ ] **Charge the lot a share of a tool, not its full price.** A real tool is paid off over many lots, so charging one lot 600 is both unfun and unrealistic.
- [ ] **New `exit-check` targets,** so this can't slip back:
  - cards add at least 6 points over side stops alone
  - PM is at most 60% of stops taken
  - the smart bot buys something in at least half its runs
  - every dealt card is played in 10% to 90% of the hands where it is playable

## Stage 4: detective work that is fair

- [ ] **E-test replaces the empty last room.** Pick 2 of 5 measurements (line resistance, leakage, C-V, cross-section, defect review). Each one rules failure modes in or out, and the diagnosis uses only what you measured.
- [ ] **The metrology side stop works the same way** mid-run and comes back to the map.
- [ ] **A "watch" state on SPC** for a small shift the rules haven't tripped on, so a green chart no longer costs 2.7 points without warning.
- [ ] **Residue unlocks something.**

## Stage 5: feel and variety

- [ ] **Phone: cards first.** The first card is about 1,530 px down on an 812 px screen, two screens of scrolling. Put the forecast, the hand and Run at the top, and fold away the wafer map and charts.
- [ ] **Show the hit.** Dies fail one by one on the wafer map as the room runs and the yield bar drops. Skipped when reduced motion is on.
- [ ] **Lot modifiers** announced at the start (M5), and 8 to 10 events instead of 3.
- [ ] **Then real people.** 2 or 3 friends, one run each, before more content.

## Questions for David

1. **Draft after each room (stage 2)?** I recommend yes. It changes how unlocks work and adds an engine action and a screen.
2. **What share of a tool's price should one lot pay?** Your call on realism. I'd start testing at one fifth, so a 600 tool costs the lot 120.
3. **Which locked cards should a new player have?** I'd start from the six named above.
4. **E-test: are those five measurements right, and which failure modes should each one separate?**

## Order and checks

One item per session, stages in order. Stages 2 and 3 move many hand-computed test values. Those get worked out independently and shown to you before any test is edited. `physics-reviewer` checks stages 2 to 4.
