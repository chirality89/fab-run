# Decisions

Settled decisions first, then open ones. Each open decision has a proposed answer. Claude Code asks David to confirm an open decision in the planning step of the milestone that needs it, then moves it to Settled with the date.

## Settled (brainstorming, Oct 2026)

| # | Decision | Answer |
|---|---|---|
| S1 | Genre | Slay the Spire–style roguelite card game |
| S2 | Lots per run | One lot, a clean run |
| S3 | Health bar | Wafer yield. Only goes down; losses multiply |
| S4 | Map | Each process area is a room or node |
| S5 | Cards vs menus | Cards where there is a real tradeoff; menus for routine settings |
| S6 | Lot types | Unlocked pool, random draw from it, modifiers on top; first run fixed |
| S7 | Balance principle | Laws fixed, situations random |
| S8 | Repo | `chirality89/fab-run`, public, GitHub Pages |
| S9 | Look | Highly stylized and bright, cleanroom palette: white, blue, yellow litho, a color per room |
| S10 | Card art (Oct 24, 2026) | Split by card kind: microscope cross-section on practices, bay window on equipment, materials and consumables, tool schematic for the inspect view and notebook, toy diorama for map rooms. Details: `docs/card-art-plan.md` |
| S11 | Tool color in art (Oct 24, 2026) | Tools are drawn in their room's color, litho tools included (yellow), as in the toy diorama style |
| D7 | Tech stack (23 Oct 2026) | Plain JavaScript ES modules, no bundler, no framework, no build step. Engine runs in Node. Matches CLAUDE.md §4 |
| O2 | Energy resource (23 Oct 2026; amended 25 Oct 2026) | Time budget per room; cards cost time. Cash is spent at procurement and on a DOE (its extra tool time and test wafers, `DOE_CASH_COST`). Equipment may still carry a running cash cost (e.g. the pad conditioner's `cashCost`) |
| O4 | How a run ends (23 Oct 2026) | Shipped (meets spec, scored), rejected (shipped below spec) or scrapped (yield below the scrap line, or the player scraps it). Cash below zero blocks purchases but does not end the run |
| O5 | First lot type (23 Oct 2026) | Inlaid Cu line. NMOS is the second lot type |
| O6 | Cards to hand (23 Oct 2026) | Draw a hand of 5 (size in `balance.js`) from the room-legal cards in the deck, using the seeded generator |
| O8 | Name (23 Oct 2026) | "Fab Run" |
| O3 | Map form (25 Oct 2026) | Cleanroom floor plan (bays are rooms, corridors are paths) that plays like Slay the Spire: the route's process rooms are fixed and in order; between them you pick 1 side stop from 2–3 offered (metrology, PM/DOE, procurement, event). Each side stop costs cycle time |
| O1 | What earns an unlock (25 Oct 2026) | Diagnosing a failure mode from the evidence on screen writes it into the notebook and earns its unlocks |
| S12 | Practice picks (22 Dec 2026) | After steps 1, 2 and 4 on the Cu line, and 1, 3 and 6 on NMOS, you are offered 3 practices for rooms ahead and take one or none, for this run. The notebook changes what can be offered and no longer adds cards to the deck. It earns extra picks before step 1: one at 3 entries, two at 6. Open to new players: pre-clean, low-current start, low-pressure polish, send-ahead wafer, chamber seasoning, ionized seed (instead of N2 storage), tilted implant, screen oxide |

## Open

**O9 — Unexpected tool down** (raised by David 25 Oct 2026; design once PM/DOE and events exist)
- A tool can go down without warning: a low chance on each visit, rising as its health falls (a wear-out hazard), and never zero for a healthy tool.
- Open: what a down tool does. A: the lot waits for repair (cycle time, and Q-time if in a window). B: reroute to a backup tool with worse SPC. C: a spare part (consumable) fixes it on the spot.
- **Proposed: A, with C as the way out**, and the chance shown on screen (rule 5: chaos is announced, even when the timing is not).
