// README und DESIGN.md sagen, was echt und was erfunden ist, nennen Version 1.0.0, den festen Vici-Stand und die
// Pressemitteilung als Quelle und stimmen mit den Daten überein; nichts verlinkt auf das eigene Repository.
// Druckt DOCS OK. Aufruf: node tests/docs.mjs
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { APP_ROOT } from "./lib/harness.mjs";

export const VERSION = "1.0.0";
const fails = [];
const read = (f) => readFileSync(path.join(APP_ROOT, f), "utf8");
const readme = read("README.md");
const design = existsSync(path.join(APP_ROOT, "DESIGN.md")) ? read("DESIGN.md") : (fails.push("kein DESIGN.md"), "");
if (!readme.includes(`Version ${VERSION}`)) fails.push(`README nennt nicht Version ${VERSION}`);
for (const [doc, text] of [["README", readme], ["DESIGN.md", design]]) if (!text.includes("bc5a0e6")) fails.push(`${doc} nennt nicht den Vici-Stand bc5a0e6`);
for (const w of ["Erfunden", "Echt", "Simuliert", "keinen Live-Betrieb", "Pressemitteilung", "mofair"]) if (!readme.includes(w)) fails.push(`README sagt nicht "${w}"`);
const box = { window: {} };
vm.createContext(box);
vm.runInContext(read("data/case.js"), box);
const D = box.window.FPLO_DATA;
const E = createRequire(import.meta.url)(path.join(APP_ROOT, "js/engine.js"));
const n = E.affected(D).length;
if (!readme.includes(`${n} Züge`)) fails.push(`README nennt nicht ${n} Züge`);
if (!readme.includes(`${E.weekendTrips(D)} Fahrten`)) fails.push(`README nennt nicht ${E.weekendTrips(D)} Fahrten`);
if (!readme.includes(D.operator)) fails.push(`README nennt das erfundene Unternehmen ${D.operator} nicht`);
// Die Annahmen in der Anleitung sind die der Daten
{
  const e = D.effort, html = read("index.html");
  for (const w of [`${e.readPerTrain} min je Zug lesen`, `${e.checkPerTrain} min je Zug abgleichen`, `${e.perError} min je Fehler`, `${e.rotation / 60} h für Fahrzeuge`, `${e.infoBase / 60} h plus ${e.infoPerTrain} min je Zug`, `${e.reviewPerTrain} min je Zug nachsehen`, `je ${Math.min(e.reviewCheck, e.reviewQuery, e.reviewRotation, e.reviewInfo)} bis ${Math.max(e.reviewCheck, e.reviewQuery, e.reviewRotation, e.reviewInfo)} min`, `${e.hoursPerDay} h am Tag`]) if (!html.includes(w)) fails.push(`die Anleitung nennt die Annahme "${w}" nicht`);
}
for (const f of ["index.html", "README.md", "DESIGN.md", "js/app.js"]) {
  if (/github\.com\/VictorPflueger\/FPLO-Prototyp|victorpflueger\.github\.io\/FPLO-Prototyp/i.test(read(f))) fails.push(`${f} verlinkt auf das eigene Repository oder die eigene Seite`);
}
for (const f of fails) console.log(`FAIL  ${f}`);
if (fails.length) process.exit(1);
console.log("DOCS OK");
