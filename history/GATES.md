# Gates: Fplo Lotse 1.0.0, a new prototype on Vici 2.0

OWNS: index.html, favicon.svg, css/**, js/**, data/**, tools/**, vici/**, tests/**, history/**, README.md, DESIGN.md, .github/workflows/**

Scope: Fplo Lotse, a new simulation-only prototype on Vici 2.0 (ViciDesign main bc5a0e6), in German throughout (lang="de"), derived from the press release of DIE GÜTERBAHNEN and mofair of 9 December 2026. It shows in six visual steps how an assistant with AI helps a railway undertaking read a late Fahrplananordnung (Fplo) of InfraGO, check it against its own timetable, find its errors, repair the vehicle rotations it breaks and publish passenger information in time; merged to main, with GitHub Pages serving it once Victor switches Pages on.

Run every check from the repository's root, with a ViciDesign checkout of bc5a0e6 at ../ViciDesign and Playwright's global modules on NODE_PATH (/opt/node22/lib/node_modules here). Run gate-check from the root with --cwd . --jobs 1: the commands are written from the root, and the browser suites collide when run side by side.

- [x] G1: Vici's page check passes on index.html (release, linked files, no 1.x names, byline, writing, guide, AI notice, exhibits, counts, short forms, panels, no advance, storage, policy)
  CHECK: node ../ViciDesign/integrations/claude/skills/vici/scripts/check-page.mjs index.html
  EXPECT: PAGE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=cbb4cfb886b43b725e56940cd302d0b311a9c83dcc82a05ce768cb9f82a528ac; exit=0; EXPECT=matched; output-sha256=24f679203125be4bb8fa9b03a03267cb2bb619084889ebe7cd25e8989910a278; output-bytes=297; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G2: vici/dist and vici/assets are byte for byte ViciDesign bc5a0e6's, and the page loads nothing from another host
  CHECK: node tests/vici-copy.mjs
  EXPECT: VICI COPY OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=1fa831f33ac384276615a307f44a245b7ee77d9a68a55ae3b5fe06830b92ef57; exit=0; EXPECT=matched; output-sha256=c0431e19812bf1237e89f55ed7fb7c28c16c4b625aa73403fc10dba57c6bf3e7; output-bytes=61; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G3: the engine is right, each figure measured against an independent recount: the timetable, the trains the closure touches, the Fplo read back into one row per train, the three planted errors found and a clean Fplo passing, the trips without a vehicle by brute force, the planner hours and the working-day dates
  CHECK: node tests/engine.mjs
  EXPECT: ENGINE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=5d7d188e8573d0233f87f05ce59c683109671c9656bf84f9fbe3a256e3bc7cd7; exit=0; EXPECT=matched; output-sha256=b427c39573b63bb6aefc54881a15f884e22011a5913841abbc3e28bfcae7988e; output-bytes=119; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G4: the story holds: six steps, each with a claim of 56 characters at most with its mark, an ask of 75 at most, two labelled exhibits numbered "Abbildung n.1" and "n.2" of which at least one is a picture, and every decision moves the key figure it names, with Undo where a decision can be taken back; the guide's figures are the walk's
  CHECK: node tests/story.mjs
  EXPECT: STORY OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=4d643d5ae7ffef54849f4e1ea4720bebd6b4371794fdb26cc574e9d0a96bbcb0; exit=0; EXPECT=matched; output-sha256=d0b7f85adf5429189f98e50befd8c852080e0aca44537a8a3d6aafa62945a76d; output-bytes=67; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G5: nothing advances by itself: every step and every decided state held 30 s without input, no countdown or Play control, a planted auto-press caught
  CHECK: node history/idle-gate.mjs
  EXPECT: IDLE GATE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=5f48f33f71f958970257cff4aefb933b000627e56526d592bfedfee63e6942b4; exit=0; EXPECT=matched; output-sha256=f1a61f1e96e5c5c664a7a56b9355a5ab496839a3b393a281f779766d385e2521; output-bytes=1113; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G6: Vici's checks (exhibits, counts, byline, writing, panels, short forms, names not ids, unknowns, no advance, AI notice) hold on every rendered screen of both walks, the list a count opens and the guide, and the browser keeps only vc-theme and vc-guide; each check first caught a planted mistake
  CHECK: node history/run-checks.mjs
  EXPECT: RUN CHECKS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ce37af854db1a127ab9256bd58a765083877310e2e359b14c4dda48b1cd00c14; exit=0; EXPECT=matched; output-sha256=03c2b2277018feda3bedbf35e78ebb9dee80daab89b775a6d55cea79eb88d4e5; output-bytes=777; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G7: the layout fits: at 1920 × 1080, 1280 × 720 and 1024 × 768, light and dark, band on one row, claim in two lines, bar and byline in view, exhibits above the bar with 20 px to spare at 1280 × 720; at 375 and 320 px nothing runs wider than the screen and the decision bar is pinned to the bottom in one row, 30 % of the screen at most
  CHECK: node history/layout.mjs
  EXPECT: LAYOUT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=9376fae3e880840ab62f233efff5d07f71f62a0542135614816357d40661a34c; exit=0; EXPECT=matched; output-sha256=0cc353ec709bb6d894f2a109c8f88cb37f40ca3f06408545fd09f8359b5369c5; output-bytes=240; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G8: the How it works guide passes Vici's browser test (opens on start, once per tab, ?guide=0, ?guide=present, chapters, rail) and the claim takes the focus after it closes
  CHECK: node history/guide-check.mjs
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=e590da91bbedc73ad58df4dd1bab2b919544a620b83c969119a8d4c034115382; exit=0; EXPECT=matched; output-sha256=0ee9caab8cbc4cd8a15aecf4511e3f37296010f42e33bd1027b529b58791abde; output-bytes=148; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G9: keyboard alone walks all six steps and every decision with a visible focus ring at each stop, with reduced motion nothing animates, and the page's own text keeps 4.5:1 in both themes
  CHECK: node history/a11y.mjs
  EXPECT: A11Y OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=206ae488d8190a01a8aee082c0443840ab4b377261d743181d67017f292380db; exit=0; EXPECT=matched; output-sha256=236351fbecf34d15c1a9de06d8425fa1a0f35320e89feed5bdd6b7f0a653be5e; output-bytes=217; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G10: the words are German throughout on every screen, in the guide, the title and the description: lang="de", no English left in the interface, no dashes as punctuation, sentences of 25 words at most, no hyphenated compound that reads as a short form
  CHECK: node history/words.mjs
  EXPECT: WORDS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=92ff8d29415a0de34ca560c6ae3bde620b41e7ac0f0bdf9a5b57a0c27922cfed; exit=0; EXPECT=matched; output-sha256=b8601ae56b437afc5e1841568e7d8a7d86f89b6bfe8bd0324204077f41ed360a; output-bytes=253; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G11: simulation only: SIMULATION in the band, no live control, no key field, no AI notice needed, and a full walk of both paths makes no request to another host
  CHECK: node tests/simulation-only.mjs
  EXPECT: SIMULATION ONLY OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=74264b3232417542f8cbfb5f57aaba39c434f6bc0b2e7bcc53d950813b24557a; exit=0; EXPECT=matched; output-sha256=9e22aff60e4be4aa490ea261eae489bc9c85ee4295714d83c435e5fca793e609; output-bytes=79; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G12: the page icon (favicon, band, loading screen) is Vici's memo, the icon proposed for the website card
  CHECK: node tests/page-icon.mjs
  EXPECT: PAGE ICON OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=3bfb2a0889b6ba1f172463353913634a00393836fe9d1236b0a12825be39a5d5; exit=0; EXPECT=matched; output-sha256=7947f6b34ee883590edfa99214551b831094bb4de7c687b1bd539d700c3d06a9; output-bytes=13; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G13: README and DESIGN.md say what is real and what is synthetic, name version 1.0.0 and the Vici commit, cite the press release, agree with the data, and the page links nowhere to its own repository
  CHECK: node tests/docs.mjs
  EXPECT: DOCS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=da61df6a3d67e16fa71295ffae1ac3b8863afa03071572dbbbe9f55afd91b9b1; exit=0; EXPECT=matched; output-sha256=19a0e3bf6b510e1f141b992a7af59e17fee9c7246373fd6b5729e8be239a52fc; output-bytes=8; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G14: every review skill in the project instructions that this environment has ran on the page (impeccable audit and critique, unslop, accessibility review, UX heuristics, refactoring UI, Steve Jobs review, ux-copy and humanizer on the German text; genjutsu:design-audit is not installed here and is named as not run), and every finding is fixed or answered in history/REVIEW.md
  EVIDENCE: 2026-12-09, three read-only review subagents (design lenses 15 findings, accessibility and heuristics 14, copy, domain and partner 20); each fixed or answered in history/REVIEW.md; design-audit answered "Unknown skill"

- [x] G15: an independent partner review of the page returns the verdict "ready"
  EVIDENCE: 2026-12-09, second partner review: all nine round-1 must-fixes resolved; "Once fix 1 is in, I would call it ready." Fix 1 (hand-side error date, now 8 January) and the wording fix are in; record in history/REVIEW.md

- [x] G16: screenshots of every step at 1920 × 1080, 1280 × 720 and 375 px, light and dark, are in history/screenshots (the pull request links them)
  CHECK: node history/shots.mjs --check
  EXPECT: SHOTS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=105d04b4e21b3d2abea0843b2e87cc3cce5279b8ba96289edbfa8cabcfae48ce; exit=0; EXPECT=matched; output-sha256=0fa7eba9e524b0fb009701c93e7590c30b68227f325529386815ba930999d8ea; output-bytes=99; shell=/bin/sh; cwd=/home/user/fplo-prototyp; path=76577a30c344/16 entries

- [x] G17: CI is green on the pull request's head commit, and the pull request lists what changed, this ledger's result, the skills used, the "For Vici" list and the "For the website" list
  EVIDENCE: 2026-12-09, PR #1 head 3ab0214: both runs of the tests workflow "success"; the PR body has What changed (Fplo Lotse 1.0.0), GATES.md 16 of 18, Skills and what they found, Screenshots (36), For Vici, For the website. Merged by hand as c96334b.

- [x] G18: merged by hand (done 2026-12-09, c96334b); once Victor switches GitHub Pages on, Pages serves 1.0.0 and the live-site workflow walks the simulation there (pending: Pages is off until Victor turns it on on 10 December 2026)
  EVIDENCE: 2026-12-10, Victor switched GitHub Pages on; pages build of be1d50a succeeded 07:23 UTC; live-site run 48495262408 printed "https://VictorPflueger.github.io/FPLO-Prototyp/ liefert diesen Commit, und die Simulation läuft bis zur Bilanz." and LIVE SITE OK