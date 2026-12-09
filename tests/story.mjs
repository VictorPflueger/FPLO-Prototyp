// The story holds, on the main path in Chromium:
//   - six steps; each screen has a claim of 46 characters at most with its figure marked, an ask in the bar of
//     75 characters at most, two panels each with its label and one exhibit, numbered "Abbildung n.1" and "n.2";
//   - each step shows at least one picture: a timeline, the Fplo page, the line, the train graph, the vehicles or
//     the hours;
//   - every decision moves the key figure it names, with the highlighter, and Undo puts it back;
//   - the guide's figures are the figures the walk shows, and every button the presenter's script names exists.
// Prints STORY OK. Usage: NODE_PATH=<global modules> node tests/story.mjs
import { APP_ROOT, launchBrowser, serveStatic, openApp } from "./lib/harness.mjs";
import { STEPS, settle } from "./lib/walk.mjs";

const PICTURES = ".chart svg, .doc";
const FIGS = ["kpi-hours", "kpi-errors", "kpi-trips", "kpi-lead"];
// [button, the figure it must move, what the figure reads after]
const MOVES = [
  ["#act-read", ["kpi-hours", "0,8"]], ["#act-next", null],
  ["#act-check", ["kpi-errors", "3"]], ["#act-next", null],
  ["#act-ask", ["kpi-hours", "1,0"]], ["#act-next", null],
  ["#act-transfer", ["kpi-trips", "0"]], ["#act-next", null],
  ["#act-publish", ["kpi-lead", "8"]], ["#act-next", null]
];
const fails = [];
const { base, close } = await serveStatic(APP_ROOT, 0);
const browser = await launchBrowser();
const p = await openApp(browser, base, { query: "?guide=0" });
const value = (id) => p.evaluate((i) => { const v = document.querySelector(`#${i} .vc-stat__value`).cloneNode(true); v.querySelectorAll(".vc-stat__was, .vc-stat__unit").forEach((x) => x.remove()); return v.textContent.trim(); }, id);
const screen = () => p.evaluate((pics) => ({
  step: document.body.dataset.step,
  claim: document.querySelector("#claim").innerText.trim(),
  mark: document.querySelector("#claim mark")?.innerText.trim(),
  ask: document.querySelector("#move-text").innerText.trim(),
  panels: [...document.querySelectorAll("[data-vc-panel]")].map((x) => ({ label: x.querySelector(".vc-panel-label")?.innerText.trim(), no: x.querySelector(".vc-exhibit__no")?.innerText.trim() })),
  pictures: document.querySelectorAll(`.vc-screen__body :is(${pics})`).length,
  buttons: [...document.querySelectorAll("#move button")].map((b) => b.innerText.trim())
}), PICTURES);
const seen = new Set();
const buttons = new Set();
const shownFigures = new Set();
const look = async () => {
  const s = await screen();
  seen.add(s.step);
  s.buttons.forEach((b) => buttons.add(b));
  const n = STEPS.indexOf(s.step) + 1;
  if (s.claim.length > 46) fails.push(`${s.step}: claim of ${s.claim.length} characters: "${s.claim}"`);
  if (!s.mark || !s.claim.includes(s.mark)) fails.push(`${s.step}: claim without its mark`);
  if (s.ask.length > 75) fails.push(`${s.step}: ask of ${s.ask.length} characters: "${s.ask}"`);
  if (s.panels.length !== 2 || s.panels.some((x) => !x.label) || s.panels.map((x) => x.no).join() !== `Abbildung ${n}.1,Abbildung ${n}.2`) fails.push(`${s.step}: panels ${JSON.stringify(s.panels)}`);
  if (!s.pictures) fails.push(`${s.step}: no picture on the screen`);
  for (const id of FIGS) shownFigures.add(`${id}=${await value(id)}`);
};
await look();
const start = Object.fromEntries(await Promise.all(FIGS.map(async (id) => [id, await value(id)])));
const want0 = { "kpi-hours": "19,9", "kpi-errors": "0", "kpi-trips": "0", "kpi-lead": "3" };
for (const [id, v] of Object.entries(want0)) if (start[id] !== v) fails.push(`${id} starts at ${start[id]}, not ${v}`);
for (const [sel, move] of MOVES) {
  const before = move ? await value(move[0]) : null;
  await p.click(sel);
  await settle(p);
  if (sel === "#act-next" && (await p.evaluate(() => document.querySelectorAll(".vc-figures [data-vc-changed]").length))) fails.push(`a new step (${await p.evaluate(() => document.body.dataset.step)}) still shows the last step's highlighter`);
  if (sel === "#act-check") {
    if ((await value("kpi-trips")) !== "16") fails.push(`the check leaves Fahrten ohne Fahrzeug at ${await value("kpi-trips")}, not 16`);
  }
  if (move) {
    const after = await value(move[0]);
    if (after === before) fails.push(`${sel} did not move ${move[0]} (${before})`);
    if (after !== move[1]) fails.push(`${sel}: ${move[0]} reads ${after}, not ${move[1]}`);
    const marked = await p.evaluate((i) => !!document.querySelector(`#${i} mark`) || !!document.querySelector(`#${i}[data-vc-changed]`), move[0]);
    if (!marked) fails.push(`${sel}: ${move[0]} moved without the highlighter`);
  }
  await look();
}
if (STEPS.some((s) => !seen.has(s))) fails.push(`steps never shown: ${STEPS.filter((s) => !seen.has(s))}`);
// every count opens what it counts
for (const step of ["lesen", "umplanen"]) {
  await p.click(`#steps [data-step='${step}'] button`); await settle(p);
  for (const c of await p.$$(".vc-screen__body .vc-count")) {
    const n = Number((await c.innerText()).match(/\d+/)[0]);
    await c.click();
    await p.waitForSelector("#list[open]");
    const rows = await p.evaluate(() => document.querySelectorAll("#list tbody tr").length);
    if (rows !== n) fails.push(`${step}: the count "${n}" opens a list of ${rows}`);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
  }
}
// Undo puts each figure back
const undoCase = [["informieren", "kpi-lead", "3"], ["umplanen", "kpi-trips", "16"], ["pruefen", "kpi-hours", "0,8"]];
for (const [step, id, back] of undoCase) {
  await p.click(`#steps [data-step='${step}'] button`); await settle(p);
  await p.click("#act-undo"); await settle(p);
  if ((await value(id)) !== back) fails.push(`Undo on ${step}: ${id} reads ${await value(id)}, not ${back}`);
}
if (await p.evaluate(() => !!document.querySelector("#kpi-lead .vc-stat__was"))) fails.push("Undo brought the lead time back to 3 days, and the struck old value still shows");
// the guide against the walk
const guide = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("#guide [data-fig]")].map((x) => [x.dataset.fig, x.textContent.trim()])));
const want = { "hours-hand": "kpi-hours=19,9", "hours-ai": "kpi-hours=1,0", errors: "kpi-errors=3", trips: "kpi-trips=16", "lead-hand": "kpi-lead=3", "lead-ai": "kpi-lead=8" };
for (const [fig, kv] of Object.entries(want)) {
  const shownValue = kv.split("=")[1];
  if (!guide[fig] || !guide[fig].startsWith(shownValue)) fails.push(`guide ${fig} reads "${guide[fig]}", the walk shows ${shownValue}`);
  if (!shownFigures.has(kv)) fails.push(`the walk never shows ${kv}`);
}
const script = await p.evaluate(() => [...document.querySelectorAll("#guide .vc-guide__path strong")].map((s) => s.textContent));
for (const line of script) {
  const m = line.match(/Drücken Sie (.+?)\.$/);
  if (m && !buttons.has(m[1])) fails.push(`the guide says press "${m[1]}", which no button reads`);
}
if (script.length !== 6) fails.push(`the presenter's script has ${script.length} steps, not 6`);
if (p.errors.length) fails.push(`page errors ${p.errors.join(" | ")}`);
await browser.close();
await close();
for (const f of fails) console.log(`FAIL  ${f}`);
if (fails.length) process.exit(1);
console.log(`6 steps, ${MOVES.filter((m) => m[1]).length} figure moves, every count and 3 Undos checked.`);
console.log("STORY OK");
