# Plan: practice picks (stage 2 of `tasks/plan-fun.md`, 22 Dec 2026, part A built 22 Dec 2026)

David said yes to the draft (22 Dec 2026). This is how it would work. In code and on screen it is called a **practice pick**, because `draft: true` already means "not reviewed by David".

## What the player sees

After some rooms, before the corridor, a screen offers **3 practices for rooms still ahead. Pick one, or take none.** Each shows its room, cost, effects and tradeoff, and the step where it is next used. A picked practice is in your hand every time the lot visits its room, for this run only.

## What a prototype showed

I built it in a scratch copy and played it with the smart bot. Cu line seeds 1-50, or 1-40 where marked *; NMOS seeds 1-30.

| Player and rule | Cu line wins | Cu mean yield | NMOS wins | NMOS mean yield |
|---|---|---|---|---|
| New player today, no picks | 26 of 50 | 68.8 | 18 of 30 | 69.2 |
| New player, 3 picks | 37 of 50 | 72.5 | 20 of 30 | 70.8 |
| New player, 3 picks, first card taken blindly | 31 of 50 | 71.1 | not run | |
| New player, a pick after every room | 37 of 50 | 72.7 | not run | |
| Full notebook, 3 picks | 36 of 50 | 73.0 | not run | |
| Full notebook, 3 picks plus 2 before step 1 | 36 of 40* | 75.9 | 23 of 30 | 72.5 |

These are small samples: a gap of 2 or 3 wins means nothing.

1. **"After every room" was a poor idea of mine.** With so few cards you end up with nearly all of them. The last corridors have nothing to offer, and the result is no better. **Three picks a run** keeps it a choice: after steps 1, 2 and 4 on the Cu line, and 1, 3 and 6 on NMOS.
2. **Picks alone would erase the notebook's advantage.** Today a full notebook puts every unlocked card in the deck. With picks only, that player does no better than a new one. **Two extra picks before step 1** bring it back to about 90% on the Cu line.
3. **Picks alone do not fix the hand.** Rooms still average about one playable card (1.0 to 1.4). The bot took low-current start in 50 of 50 Cu runs and low-pressure polish in 48, because plating and CMP have no other card. A real choice there needs **new cards that compete for the same minutes**. That is part B.

## Part A: the picks (one session)

- [x] `lotTypes.js`: mark the steps that are followed by a pick.
- [x] `balance.js`: 3 cards per pick; 2 extra picks before step 1 for a full notebook (question 1).
- [x] New `src/engine/practicePick.js` (`run.js` is near its 400-line limit): which practices can be offered, and taking one. It offers only a practice that:
  - this player has open, and is not already in the deck
  - has a room still ahead where it lowers a risk the lot will really have there. Today some cards do nothing on NMOS, such as chamber seasoning and the etch stop.
  - does not need equipment the lot lacks
- [x] The picks use their own seeded generator, so every seed keeps its tools, map and scatter.
- [x] **Taking none stays allowed,** so a do-nothing run gives exactly the same yields as today and the hand-computed tests should not move.
- [x] The notebook changes what can be **offered**; it no longer adds cards to the deck. Update its wording and DESIGN.md §8-9.
- [x] Open to new players: pre-clean, low-current start, low-pressure polish, send-ahead wafer, chamber seasoning, ionized seed, and for NMOS tilted implant and screen oxide (question 2).
- [x] New screen in its own two files, since `view.js` and `render.js` are already over 400 lines. Save version 9; the notebook is kept.
- [x] Bots: the smart bot must learn to value a card it doesn't hold yet (its "do nothing more" look-ahead scores every pick as worthless). Random and casual pick by their own rules.
- [x] Tests: same seed gives the same offers; nothing useless is ever offered; taking none changes nothing; a save made mid-pick resumes; phone and desktop screens.

**Done when:** tests and screens pass, and on 100 seeds new players win 40 to 75% and a full notebook at least 90% on the Cu line. The Cu new-player result (74%) is right at the top of its range, so the yield target may need a small nudge. I would bring you that number, not change it quietly. NMOS will likely still miss 90% (it does today); that stays with stage 3.

### Result (smart, casual, random and do-nothing bots, seeds 1-100, wins)

| Bot | Target | Cu before | Cu with picks | NMOS before | NMOS with picks |
|---|---|---|---|---|---|
| Does nothing | at most 5% | 4 | 4 | 2 | 2 |
| Random | under 10% | 2 | 6 | 0 | 3 |
| Casual, new player | under 35% | 22 | **47** | 31 | 33 |
| Smart, new player | 40 to 75% | 48 | 72 | 61 | 68 |
| Smart, full notebook | at least 90% | 96 | **86** | **86** | **78** |

Bold misses its target. "Before", a full notebook put every unlocked card in the deck; now it gives more to choose from and two extra picks. A third extra pick did not help (87 on the Cu line). The bot still took low-current start in 100 of 100 Cu runs and low-pressure polish in 95: plating and CMP need part B. **No balance number was changed; how to close the gaps is David's call.**

## Part B: cards that compete (the next session)

- [ ] About 8 new practices, so most rooms have two that don't both fit the time budget. Plating and CMP first: they have one card each and nothing in the starter deck.
- [ ] `content-drafter` drafts them, `physics-reviewer` checks them, then you do. All from public, textbook practice.
- [ ] **Done when** the bot takes no practice in more than 80% of the picks that offer it, and most rooms can deal two playable cards to a player who picked for them.

### Drafted 22 Dec 2026: plating and CMP

Four practices, `draft: true`, drawn and in `content.js`. For now each is locked behind a notebook entry.

| Card | Cost | Effect | Competes with |
|---|---|---|---|
| Partial bath change (plating) | 5 min, 80 cash | void x0.45 | Low-current start: 8 min, free, void x0.5 |
| Extra leveler dose (plating) | 4 min, 30 cash | dishing x0.6, void x1.2 | Low-current start; it pays off later, at CMP |
| Rate check wafer (CMP) | 6 min, 20 cash | rate drift x0.45 | Low-pressure polish: 6 min, 30 cash, dishing x0.6 |
| Shorter over-polish (CMP) | 2 min | dishing x0.75, rate drift x1.3 | Fits beside either, but hurts when the rate has drifted |

Both rooms give 10 minutes, so low-current start excludes both new plating cards, and low-pressure polish excludes the rate check. `physics-reviewer` passed the physics. It found the first bath change (void x0.65, 100 cash) nearly always worse than low-current start, so it was made stronger and cheaper. The leveler dose was made stronger too (dishing x0.7 to x0.6).

Wins on seeds 1-100. "Open" means new players can be offered the four cards from the first run:

| Bot | Target | Cu, locked | Cu, open | NMOS, locked | NMOS, open |
|---|---|---|---|---|---|
| Random, new player | under 10% | 6 | 6 | 3 | 2 |
| Casual, new player | under 35% | 47 | 37 | 33 | 35 |
| Smart, new player | 40 to 75% | 72 | 67 | 68 | 69 |
| Smart, full notebook | at least 90% | 75 | 75 | 78 | 78 |

With the cards open, the smart bot takes low-current start in 67 of 100 Cu runs (was 100) and low-pressure polish in 61 (was 95). **The full notebook got worse on the Cu line: 86 to 75.** More cards in the pool make the strong ones turn up less often, so a bigger notebook can hurt. That needs its own fix.

## Questions for David

David took the recommended answers to 1 and 2 (22 Dec 2026). For question 3 David asked for a draft (22 Dec 2026); it is above, for review.

4. **Open the four new cards to new players?** Recommended: yes.
5. **Keep a full notebook an advantage:** for example, show 4 practices per pick instead of 3 to a full notebook. Not tested yet.
6. **Partial bath change** is unlocked by the overhang void. Keyhole void fits at least as well, but a test lists exactly what keyhole unlocks, and that list is only changed with your OK.

1. **Notebook advantage:** two extra picks before step 1 with a full notebook, growing as it fills (one at 3 entries, two at 6)? I recommend yes. The alternative is that the notebook adds variety only, and experienced players win about as often as new ones. I have only tested the full notebook, not the steps on the way.
2. **Open cards: ionized seed instead of N2 storage?** I first proposed N2 storage. But N2 storage is the only reward for diagnosing the Q-time failure on the Cu line, and it costs no minutes, so it is never a hard choice. Ionized seed and pre-clean don't both fit in the deposition room (9 + 10 of 15 minutes), which is a real one. The bot does about as well either way (31 wins against 32 of 40).
3. **For part B:** in plating and in CMP, which two practices would you really have to choose between on a shift? Your answer beats anything I'd draft.
