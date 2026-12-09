// Gate oracle: Vici's own checks on every screen the page draws, not only on index.html as written.
// check-page.mjs reads the file; it can't see what js/app.js writes while the story runs. So this walks both
// paths (tests/lib/walk.mjs) in Chromium, takes the rendered markup of every screen, the guide and the list a
// count opens, and runs Vici's pure functions on it:
//   exhibits, counts, byline, writing, panels, short forms (step by step, against js/glossary.js), names not
//   record ids (the case's dates as the data writes them, which the screen must give in words), AI notice,
//   unknowns, no advance; and what
//   the browser keeps after a full walk (storedKeyProblems).
// Every check first fails on a planted mistake in a real screen; if one does not, the oracle fails.
// Prints RUN CHECKS OK. Usage: NODE_PATH=<global modules> node history/run-checks.mjs
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { APP_ROOT, launchBrowser, serveStatic, openApp, viciDir } from "../tests/lib/harness.mjs";
import { walk } from "../tests/lib/walk.mjs";

const VICI = viciDir();
if (!VICI) { console.log("FAIL  no ViciDesign checkout (../ViciDesign or VICI_DIR)"); process.exit(1); }
const lib = async (f) => import(pathToFileURL(path.join(VICI, "scripts", "lib", f)).href);
const { exhibitProblems } = await lib("exhibit.mjs");
const { countProblems } = await lib("counts.mjs");
const { bylineProblems } = await lib("byline.mjs");
const { writingProblems } = await lib("writing.mjs");
const { panelProblems } = await lib("panels.mjs");
const { shortFormProblems, SHORT_FORM_ALLOW } = await lib("shortforms.mjs");
const { recordIdProblems } = await lib("ids.mjs");
const { aiNoticeProblems } = await lib("ai.mjs");
const { provisionalProblems } = await lib("provisional.mjs");
const { autoAdvanceProblems } = await lib("advance.mjs");
const { storedKeyProblems } = await lib("storage.mjs");
const { GLOSSARY, NAMES } = createRequire(import.meta.url)(path.join(APP_ROOT, "js", "glossary.js"));
const glossary = GLOSSARY.map((g) => g.term);
const allow = [...SHORT_FORM_ALLOW, ...NAMES.map((x) => x.term)];

// The data's ids: the days as the data writes them (2027-01-16). The screen gives each in words.
const box = { window: {} };
vm.createContext(box);
vm.runInContext(readFileSync(path.join(APP_ROOT, "data", "case.js"), "utf8"), box);
const D = box.window.FPLO_DATA;
const ids = [...new Set([D.fplo.received, D.closure.fromDay, D.closure.toDay, ...D.weekend, D.crew.deadline, D.repair.day, "2026-12-25"])];

const checks = (html, step) => [
  ["exhibits", exhibitProblems(html)], ["counts", countProblems(html)], ["byline", bylineProblems(html)],
  ["writing", writingProblems(html)], ["panels", panelProblems(html)], ["short forms", shortFormProblems(step, glossary, { allow })],
  ["names", recordIdProblems(html, ids)], ["AI notice", aiNoticeProblems(html)], ["unknowns", provisionalProblems(html)],
  ["no advance", autoAdvanceProblems(html)]
];
const snap = (p) => p.evaluate(() => {
  const doc = document.documentElement.cloneNode(true);
  doc.querySelectorAll("script, #boot").forEach((x) => x.remove());
  doc.querySelectorAll("details").forEach((d) => d.setAttribute("open", ""));
  const seen = (sel) => { const el = document.querySelector(sel)?.cloneNode(true); if (!el) return ""; el.querySelectorAll("[hidden], dialog:not([open])").forEach((x) => x.remove()); return el.outerHTML; };
  return { html: `<!doctype html>${doc.outerHTML}`, step: [".vc-screen__head", ".vc-screen__body", "#move"].map(seen).join("\n") };
});

const { base, close } = await serveStatic(APP_ROOT, 0);
const browser = await launchBrowser();

// ---- controls -------------------------------------------------------------------------------------------
const controls = [];
{
  const p = await openApp(browser, base, { query: "?guide=0&step=lesen" });
  const { html, step } = await snap(p);
  const plant = (name, bad, fn) => controls.push([name, fn(bad).length > 0]);
  plant("exhibits: an exhibit without its source line", html.replace(/<p class="vc-exhibit__source"[^>]*>[\s\S]*?<\/p>/, ""), exhibitProblems);
  plant("counts: a count that opens nothing", html.replace("</main>", '<button type="button" class="vc-count">3 Züge</button></main>'), countProblems);
  plant("byline: a byline without the website link", html.replace(/href="https:\/\/victorpflueger\.github\.io\/VIP\/index\.html"/, 'href="#"'), bylineProblems);
  plant("writing: an em dash", html.replace("</main>", "<p>Der Zug fällt aus — der Bus fährt.</p></main>"), writingProblems);
  plant("panels: a panel without its label", html.replace(/<p class="vc-panel-label"[^>]*>[\s\S]*?<\/p>/, ""), panelProblems);
  plant("short forms: EVU never written out nor in the glossary", step.replace("</h1>", " EVU</h1>"), (h) => shortFormProblems(h, glossary, { allow }));
  plant("short forms: InfraGO in the glossary but not written out", step.replace(/<h1([^>]*)>/, "<h1$1>InfraGO "), (h) => shortFormProblems(h, glossary, { allow }));
  plant("short forms: a hyphenated compound such as Fplo-Lotse", step.replace("</h1>", " Fplo-Lotse</h1>"), (h) => shortFormProblems(h, glossary, { allow }));
  plant("names: a day as the data writes it", html.replace("</main>", `<p>Am ${D.weekend[0]} fährt der Bus.</p></main>`), (h) => recordIdProblems(h, ids));
  plant("no advance: a Play button", html.replace("</main>", '<button type="button">Play</button></main>'), autoAdvanceProblems);
  plant("storage: a key of the page's own kept", { local: ["vc-theme", "fplolotse.state"], session: [] }, (s) => storedKeyProblems(s, { prefix: "fplolotse" }));
  await p.context().close();
}
for (const [what, fine] of controls) console.log(`${fine ? "PASS" : "FAIL"}  control: ${what}`);
if (controls.some(([, fine]) => !fine)) { await browser.close(); await close(); console.log("\nA check did not fail on its planted mistake: the oracle can't be trusted."); process.exit(1); }
console.log("CONTROLS OK\n");

// ---- every screen of both paths, the guide and the list --------------------------------------------------
const problems = [];
let screens = 0;
const record = (where, { html, step }) => { screens += 1; for (const [name, found] of checks(html, step)) for (const f of found) problems.push(`${where}: ${name}: ${f}`); };
let kept = null;
for (const path of ["main", "other"]) {
  const p = await walk(browser, base, path, async (pg, label) => record(label, await snap(pg)));
  if (path === "main") {
    await p.click("#steps [data-step='umplanen'] button");
    await p.click(".vc-count[data-filter='missing']");
    await p.waitForSelector("#list[open]");
    record("the list a count opens", await snap(p));
    await p.keyboard.press("Escape");
    kept = await p.evaluate(async () => ({
      local: Object.keys(localStorage), session: Object.keys(sessionStorage), cookie: document.cookie,
      databases: (await (indexedDB.databases?.() || Promise.resolve([]))).map((d) => d.name), caches: "caches" in self ? await caches.keys() : []
    }));
  }
  if (p.errors.length) problems.push(`${path}: page errors ${p.errors.join(" | ")}`);
  await p.context().close();
}
{
  const p = await openApp(browser, base, {});
  await p.waitForSelector("#guide[open]");
  record("the guide, open", await snap(p));
  await p.context().close();
}
for (const f of storedKeyProblems(kept, { prefix: "fplolotse" })) problems.push(`storage after a full walk: ${f}`);
console.log(`storage kept: ${JSON.stringify(kept)}`);
await browser.close();
await close();

const unique = [...new Set(problems)];
for (const x of unique.slice(0, 60)) console.log(`FAIL  ${x}`);
if (unique.length > 60) console.log(`… and ${unique.length - 60} more`);
console.log(`\n${screens} screens on both paths, the list and the guide: ${unique.length} problem(s).`);
if (unique.length) process.exit(1);
console.log("RUN CHECKS OK");
