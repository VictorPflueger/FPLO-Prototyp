# Reviews, Fplo Lotse 1.0.0

Each review ran read-only as its own subagent on history/screenshots and the code, on 9 December 2026.

## Round 1

| Lens | What it found | What changed |
|---|---|---|
| impeccable (audit, critique; detect scan clean), unslop, refactoring-ui, steve-jobs-design-review | Bilanz struck the last value, not the hand baseline (0,8 → 1,0 h beside "18,9 h weniger"); timeline labels crossed by date lines; station names and "Seite 1 von 12" overlap on phones; left panel label wrong on steps 5 and 6; key figures not on one line; one train in two colours; legend misses the dotted line; claim minutes vs figure hours | Hours and lead strike the hand value, trips the value before, errors never; labels sit on a background plate; phone line map names 4 stations, page number in the flow; panel label per step; reserved line for the old value at tall screens; highlight colour in both panels; legend entry for the dotted line; claim in hours |
| genjutsu:design-audit | Not run: the skill is not installed in this environment ("Unknown skill") | Covered by the four design lenses above |
| design:accessibility-review (WCAG 2.2 AA) | Undo left later decisions and the log inconsistent; decisions not announced (4.1.3); struck value read without context (1.3.1); chart text named "Rot"; Fplo page role=img hid its text; closure area 1.6:1 (1.4.11); stepper 15 px targets at 320 px (2.5.8); theme toggle name; stepper list an empty tab stop; log summary 21 px | Undo is now "Entscheidung ändern": clears this and later decisions, closes later steps, logs it; decisions announced in the live region; hidden "vorher … jetzt"; "hervorgehoben und nummeriert"; role=group; closure stroke --vc-border-strong, dashed; stepper buttons 24 px on phones; aria-label "Dunkles Design"; overflow clip; summary 24 px |
| ux-design:ux-heuristics | Same undo issue (H1, H3, H5); baseline lost (H4, H6); InfraGO long form in a callout title (H8) | As above; the long form now lands in a line above the errors |
| design:ux-copy, humanizer, rail domain check | "fährt durch die Sperrung"; "3 von 40 Zeilen" counts a missing train as a line; subtitle overclaims; transfer without a path order; 62 % attributed to the associations, it is InfraGO's statement; FPE missing; passenger text "später" ambiguous, Freden not named; grammar of the bus claim; "Reservezug" vs "Reservefahrzeug" | All replaced with the reviewer's wording or close to it |
| Partner review | Not ready, close: assumptions not in the guide; deadline shown as fact; Bilanz hides the bus consequence by hand; first claim does not say the Fplo is late; "0,0 h" check looks like magic | Assumptions paragraph in the guide (tests/docs.mjs checks it against the data); deadline moved to "Erfunden"; "16, Busse statt Zügen"; claim "Die Fplo kommt 12 Tage nach der Frist."; the Lotse now costs 10 min to check and 1 min per train (1,5 h, not 1,0 h) |

Known and kept: the phone screenshots are full-page captures, so the sticky band and bar appear mid-page; the vc-attention ring looks like a focus ring (Vici's own component, on the For Vici list).

## Round 2 (partner)

All nine round-1 must-fixes resolved. New: the hand column dated the error report from the total hours; now it is the day reading and checking end (8 January). Guide wording "2 h plus 2 min je Zug". Verdict after these two fixes: ready.
