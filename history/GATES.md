# Gates: Fplo Lotse 1.0.0, a new prototype on Vici 2.0

OWNS: index.html, favicon.svg, css/**, js/**, data/**, tools/**, vici/**, tests/**, history/**, README.md, DESIGN.md, .github/workflows/**

Scope: Fplo Lotse, a new simulation-only prototype on Vici 2.0 (ViciDesign main bc5a0e6), in German throughout (lang="de"), derived from the press release of DIE GÜTERBAHNEN and mofair of 9 December 2026. It shows in six visual steps how an assistant with AI helps a railway undertaking read a late Fahrplananordnung (Fplo) of InfraGO, check it against its own timetable, find its errors, repair the vehicle rotations it breaks and publish passenger information in time; merged to main, with GitHub Pages serving it once Victor switches Pages on.

Run every check from the repository's root, with a ViciDesign checkout of bc5a0e6 at ../ViciDesign and Playwright's global modules on NODE_PATH (/opt/node22/lib/node_modules here). Run gate-check from the root with --cwd . --jobs 1: the commands are written from the root, and the browser suites collide when run side by side.

- [ ] G1: Vici's page check passes on index.html (release, linked files, no 1.x names, byline, writing, guide, AI notice, exhibits, counts, short forms, panels, no advance, storage, policy)
  CHECK: node ../ViciDesign/integrations/claude/skills/vici/scripts/check-page.mjs index.html
  EXPECT: PAGE OK

- [ ] G2: vici/dist and vici/assets are byte for byte ViciDesign bc5a0e6's, and the page loads nothing from another host
  CHECK: node tests/vici-copy.mjs
  EXPECT: VICI COPY OK

- [ ] G3: the engine is right, each figure measured against an independent recount: the timetable, the trains the closure touches, the Fplo read back into one row per train, the three planted errors found and a clean Fplo passing, the trips without a vehicle by brute force, the planner hours and the working-day dates
  CHECK: node tests/engine.mjs
  EXPECT: ENGINE OK

- [ ] G4: the story holds: six steps, each with a claim of 56 characters at most with its mark, an ask of 75 at most, two labelled exhibits numbered "Abbildung n.1" and "n.2" of which at least one is a picture, and every decision moves the key figure it names, with Undo where a decision can be taken back; the guide's figures are the walk's
  CHECK: node tests/story.mjs
  EXPECT: STORY OK

- [ ] G5: nothing advances by itself: every step and every decided state held 30 s without input, no countdown or Play control, a planted auto-press caught
  CHECK: node history/idle-gate.mjs
  EXPECT: IDLE GATE OK

- [ ] G6: Vici's checks (exhibits, counts, byline, writing, panels, short forms, names not ids, unknowns, no advance, AI notice) hold on every rendered screen of both walks, the list a count opens and the guide, and the browser keeps only vc-theme and vc-guide; each check first caught a planted mistake
  CHECK: node history/run-checks.mjs
  EXPECT: RUN CHECKS OK

- [ ] G7: the layout fits: at 1920 × 1080, 1280 × 720 and 1024 × 768, light and dark, band on one row, claim in two lines, bar and byline in view, exhibits above the bar with 20 px to spare at 1280 × 720; at 375 and 320 px nothing runs wider than the screen and the decision bar is pinned to the bottom in one row, 30 % of the screen at most
  CHECK: node history/layout.mjs
  EXPECT: LAYOUT OK

- [ ] G8: the How it works guide passes Vici's browser test (opens on start, once per tab, ?guide=0, ?guide=present, chapters, rail) and the claim takes the focus after it closes
  CHECK: node history/guide-check.mjs
  EXPECT: GUIDE BEHAVIOUR OK

- [ ] G9: keyboard alone walks all six steps and every decision with a visible focus ring at each stop, with reduced motion nothing animates, and the page's own text keeps 4.5:1 in both themes
  CHECK: node history/a11y.mjs
  EXPECT: A11Y OK

- [ ] G10: the words are German throughout on every screen, in the guide, the title and the description: lang="de", no English left in the interface, no dashes as punctuation, sentences of 25 words at most, no hyphenated compound that reads as a short form
  CHECK: node history/words.mjs
  EXPECT: WORDS OK

- [ ] G11: simulation only: SIMULATION in the band, no live control, no key field, no AI notice needed, and a full walk of both paths makes no request to another host
  CHECK: node tests/simulation-only.mjs
  EXPECT: SIMULATION ONLY OK

- [ ] G12: the page icon (favicon, band, loading screen) is Vici's memo, the icon proposed for the website card
  CHECK: node tests/page-icon.mjs
  EXPECT: PAGE ICON OK

- [ ] G13: README and DESIGN.md say what is real and what is synthetic, name version 1.0.0 and the Vici commit, cite the press release, agree with the data, and the page links nowhere to its own repository
  CHECK: node tests/docs.mjs
  EXPECT: DOCS OK

- [ ] G14: every review skill in the project instructions ran on the page (impeccable audit and critique, unslop, accessibility review, UX heuristics, refactoring UI, design audit, Steve Jobs review, humanizer on the German text), and every finding is fixed or answered in history/REVIEW.md

- [ ] G15: an independent partner review of the page returns the verdict "ready"

- [ ] G16: screenshots of every step at 1920 × 1080, 1280 × 720 and 375 px, light and dark, are in history/screenshots (the pull request links them)
  CHECK: node history/shots.mjs --check
  EXPECT: SHOTS OK

- [ ] G17: CI is green on the pull request's head commit, and the pull request lists what changed, this ledger's result, the skills used, the "For Vici" list and the "For the website" list

- [ ] G18: merged by hand; once Victor switches GitHub Pages on, Pages serves 1.0.0 and the live-site workflow walks the simulation there (pending: Pages is off until Victor turns it on on 10 December 2026)
