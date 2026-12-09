// Gate-Orakel: Die Seite spricht Deutsch und hält die Hausregeln ein, auf jedem Bildschirm beider Wege, in der
// Anleitung, in der Liste, die ein Zähler öffnet, in Titel, Beschreibung, aria-label und title.
//   - lang="de" auf der Seite;
//   - kein englisches Wort der Oberfläche (Liste unten), auch nicht in Vicis eingebauten Wörtern;
//   - kein Gedankenstrich: kein Halbgeviert- oder Geviertstrich, kein Bindestrich mit Leerzeichen auf beiden Seiten;
//   - ein Satz hat höchstens 25 Wörter;
//   - keine Kurzform mit Bindestrich (zwei Großbuchstaben in einem Wort mit Bindestrich, etwa "KI-Modell"),
//     weil Vicis Kurzformen-Prüfung sie nicht ausschreiben kann.
// Kontrollen: ein Satz mit 30 Wörtern, ein Gedankenstrich, ein englisches Wort und "KI-Modell" müssen auffallen.
// Druckt WORDS OK. Aufruf: NODE_PATH=<globale Module> node history/words.mjs
import { APP_ROOT, launchBrowser, serveStatic, openApp } from "../tests/lib/harness.mjs";
import { walk } from "../tests/lib/walk.mjs";

const ENGLISH = /\b(the|and|with|from|this|that|your|you|of|to|next|back|close|source|figure|chapter|built by|step|steps|show|open|theme|light|dark|guide|how it works|key figures|decision|start again|undo|skip|previous|done)\b/i;
const HYPHEN_SHORT = /(?:^|[\s(„"])([^\s]*-[^\s]*)/g;

const units = () => {
  const roots = [...document.querySelectorAll("header, .vc-screen__head, .vc-screen__body, #move, footer, dialog[open]")];
  const text = roots.flatMap((root) =>
    [...root.querySelectorAll("h1, h2, h3, p, li, td, th, figcaption, label, legend, summary, button, a, caption, text, span.vc-tag, small")]
      .filter((el) => !el.closest("pre, [data-vc-verbatim], .doc"))
      .filter((el) => !el.querySelector("p, li, td, button, a, h2, h3"))
      .map((el) => el.textContent.replace(/\s+/g, " ").trim()));
  const attrs = [...document.querySelectorAll("[aria-label], [title], [aria-description]")]
    .filter((el) => !el.closest(".doc"))
    .flatMap((el) => ["aria-label", "title", "aria-description"].map((a) => el.getAttribute(a)).filter(Boolean));
  return [...text, ...attrs].filter(Boolean);
};

function problemsOf(list) {
  const out = [];
  for (const text of list) {
    for (const s of text.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9„"])/)) {
      const words = s.split(/\s+/).filter((w) => /[A-Za-zÄÖÜäöüß0-9€]/.test(w)).length;
      if (words > 25) out.push(`${words} Wörter, mehr als 25: "${s.slice(0, 80)}…"`);
    }
    if (/[–—]|\s-\s/.test(text)) out.push(`Gedankenstrich: "${text.slice(0, 80)}"`);
    const en = text.match(ENGLISH);
    if (en) out.push(`englisches Wort "${en[0]}": "${text.slice(0, 70)}"`);
    for (const m of text.matchAll(HYPHEN_SHORT)) {
      const tok = m[1];
      if ((tok.match(/[A-ZÄÖÜ]/g) || []).length >= 2 && /[A-Za-zÄÖÜäöü]-[A-Za-zÄÖÜäöü]/.test(tok)) out.push(`Kurzform mit Bindestrich "${tok}"`);
    }
  }
  return out;
}

{
  const controls = [
    ["ein Satz mit 30 Wörtern", ["Dieser Satz steht hier mit Absicht und hat viel zu viele Wörter, damit das Orakel mehr als fünfundzwanzig von ihnen zählen muss, heute und morgen und auch noch übermorgen."], true],
    ["ein Gedankenstrich", ["Der Bus fährt – der Zug wartet."], true],
    ["ein englisches Wort", ["Next"], true],
    ["KI-Modell", ["Ein KI-Modell liest die Fplo."], true],
    ["ein sauberer Satz", ["Der Lotse prüft jede Fahrt gegen den Fahrplan."], false]
  ];
  let bad = false;
  for (const [what, list, expectHit] of controls) {
    const hit = problemsOf(list).length > 0;
    const fine = hit === expectHit;
    bad ||= !fine;
    console.log(`${fine ? "PASS" : "FAIL"}  Kontrolle: ${what}`);
  }
  if (bad) process.exit(1);
}

const { base, close } = await serveStatic(APP_ROOT, 0);
const browser = await launchBrowser();
const problems = [];
let screens = 0;
let blocks = 0;
for (const path of ["main", "other"]) {
  const p = await walk(browser, base, path, async (pg, label) => {
    await pg.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    const list = await pg.evaluate(units);
    screens += 1;
    blocks += list.length;
    for (const x of problemsOf(list)) problems.push(`${label}: ${x}`);
    // die Liste, die ein Zähler öffnet
    const count = await pg.$("#body .vc-count, #head-text .vc-count");
    if (count) {
      await count.click();
      await pg.waitForSelector("#list[open]");
      for (const x of problemsOf(await pg.evaluate(units))) problems.push(`${label}, Liste: ${x}`);
      await pg.keyboard.press("Escape");
    }
  });
  await p.context().close();
}
{
  const p = await openApp(browser, base, {});
  await p.waitForSelector("#guide[open]");
  const chapters = await p.$$eval("#guide [data-vc-guide-chapter], #guide .vc-guide__chapter", (l) => l.length);
  const seen = new Set();
  for (let i = 0; i < Math.max(chapters, 1) + 1; i++) {
    for (const t of await p.evaluate(units)) seen.add(t);
    const next = await p.$("#guide [data-vc-guide-next]:not([disabled]), #guide .vc-guide__next:not([disabled])");
    if (!next) break;
    await next.click().catch(() => {});
    await p.waitForTimeout(150);
  }
  const all = await p.evaluate(() => [...document.querySelectorAll("#guide h2, #guide h3, #guide p, #guide li, #guide td, #guide th, #guide caption, #guide button")].map((el) => el.textContent.replace(/\s+/g, " ").trim()).filter(Boolean));
  for (const t of all) seen.add(t);
  blocks += seen.size;
  for (const x of problemsOf([...seen])) problems.push(`Anleitung: ${x}`);
  const lang = await p.evaluate(() => document.documentElement.lang);
  if (lang !== "de") problems.push(`lang ist "${lang}", nicht de`);
  const meta = await p.evaluate(() => [document.title, document.querySelector('meta[name="description"]').content]);
  for (const x of problemsOf(meta)) problems.push(`Titel oder Beschreibung: ${x}`);
  await p.context().close();
}
await browser.close();
await close();
const unique = [...new Set(problems)];
for (const x of unique.slice(0, 60)) console.log(`FAIL  ${x}`);
console.log(`\n${screens} Bildschirme und die Anleitung, ${blocks} Textblöcke: ${unique.length} Problem(e).`);
if (unique.length) process.exit(1);
console.log("WORDS OK");
