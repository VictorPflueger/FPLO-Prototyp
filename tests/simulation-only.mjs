// Nur Simulation: Das Band sagt SIMULATION, die Seite hat keine Live-Steuerung, kein Schlüsselfeld und keinen
// Live-Dialog, ihre Sicherheitsregel erlaubt keine Verbindung, und ein Gang durch beide Wege fragt keinen anderen
// Host an. Weil kein Modell läuft, braucht es keinen KI-Hinweis (Vicis Regel), und keiner erscheint.
// Kontrolle: eine eingeschleuste Anfrage an einen anderen Host muss auffallen.
// Druckt SIMULATION ONLY OK. Aufruf: NODE_PATH=<globale Module> node tests/simulation-only.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { APP_ROOT, launchBrowser, serveStatic, openApp } from "./lib/harness.mjs";
import { walk } from "./lib/walk.mjs";

const fails = [];
const html = readFileSync(path.join(APP_ROOT, "index.html"), "utf8");
const tag = (html.match(/id="mode-tag"[^>]*>([^<]+)</) || [])[1];
if (tag !== "SIMULATION") fails.push(`the band's tag reads "${tag}"`);
if (/data-vc-live|vc-live|type="password"|api\.anthropic|Run it live|LIVE</.test(html)) fails.push("the page holds a live control, a key field or a live-run dialog");
if (!/connect-src 'none'/.test(html)) fails.push("the security policy lets the page connect somewhere");
for (const f of ["js/app.js", "js/engine.js"]) if (/anthropic|api_key|apiKey|localStorage|sessionStorage/.test(readFileSync(path.join(APP_ROOT, f), "utf8"))) fails.push(`${f} holds a key, a model call or storage`);
const { base, close } = await serveStatic(APP_ROOT, 0);
const browser = await launchBrowser();
let external = [];
for (const p of ["main", "other"]) {
  const page = await walk(browser, base, p, async () => {});
  external = external.concat(page.external);
  const notice = await page.evaluate(() => /You are interacting with an AI system|Sie interagieren mit einem KI-System/.test(document.body.innerText));
  if (notice) fails.push("ein KI-Hinweis erscheint, obwohl kein Modell läuft");
  await page.context().close();
}
if (external.length) fails.push(`requests to other hosts: ${[...new Set(external)].join(", ")}`);
// control: with the page's own security policy set aside, a planted request to another host must be listed
{
  const ctx = await browser.newContext({ bypassCSP: true });
  const page = await ctx.newPage();
  const seen = [];
  const origin = new URL(base).origin;
  await ctx.route("**/*", (r) => { const u = r.request().url(); if (u.startsWith(origin) || u.startsWith("data:")) return r.continue(); seen.push(u); return r.abort("blockedbyclient"); });
  await page.goto(base + "?guide=0");
  await page.evaluate(() => { const i = new Image(); i.src = "https://example.org/x.png"; document.body.append(i); });
  await page.waitForTimeout(500);
  if (!seen.length) fails.push("control: a request to another host was not caught");
  await ctx.close();
}
await browser.close();
await close();
for (const f of fails) console.log(`FAIL  ${f}`);
if (fails.length) process.exit(1);
console.log("Beide Wege gegangen: Keine Anfrage hat die Seite verlassen.");
console.log("SIMULATION ONLY OK");
