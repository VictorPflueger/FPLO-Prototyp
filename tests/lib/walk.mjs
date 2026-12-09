// Die Wege, die jedes Browser-Orakel geht: Jeder Weg drückt, was eine Vortragende drücken würde, vom Eingang bis zur
// Bilanz, und reicht jeden Bildschirm unterwegs an den Aufrufer. Der Hauptweg ist der der Anleitung; der andere Weg
// nimmt jede andere Wahl (selbst korrigieren, Busse statt Zügen, auf die Antwort warten, Rückgängig, von vorn), damit
// die Prüfungen jeden Bildschirm sehen, den die Seite zeichnen kann.
import { openApp } from "./harness.mjs";

export const STEPS = ["eingang", "lesen", "pruefen", "umplanen", "informieren", "bilanz"];

const MAIN = [
  ["eingang, vorher", null], ["eingang, gelesen", "#act-read"],
  ["lesen, vorher", "#act-next"], ["lesen, abgeglichen", "#act-check"],
  ["pruefen, vorher", "#act-next"], ["pruefen, Rückfrage gesendet", "#act-ask"],
  ["umplanen, vorher", "#act-next"], ["umplanen, Überführung freigegeben", "#act-transfer"],
  ["informieren, vorher", "#act-next"], ["informieren, veröffentlicht", "#act-publish"],
  ["bilanz", "#act-next"]
];
const OTHER = [
  ["eingang, gelesen", "#act-read"],
  ["lesen, vorher", "#act-next"], ["lesen, abgeglichen", "#act-check"],
  ["pruefen, vorher", "#act-next"], ["pruefen, selbst korrigiert", "#act-self"],
  ["pruefen, rückgängig", "#act-undo"], ["pruefen, wieder selbst korrigiert", "#act-self"],
  ["umplanen, vorher", "#act-next"], ["umplanen, Busse statt Zügen", "#act-bus"],
  ["informieren, vorher", "#act-next"], ["informieren, gewartet", "#act-wait"],
  ["informieren, rückgängig", "#act-undo"], ["informieren, wieder gewartet", "#act-wait"],
  ["bilanz, anderer Weg", "#act-next"], ["eingang, von vorn", "#act-again"]
];
export const PATHS = { main: MAIN, other: OTHER };

/** Wartet, bis der Schritt steht (Grafiken gezeichnet, Leiste gefüllt). */
export async function settle(p) {
  await p.waitForFunction(() => !document.querySelector("#move-actions:empty"), null, { timeout: 10000 });
  await p.waitForTimeout(120);
}

/** Geht einen Weg in einer frischen Seite und ruft visit(page, label) auf jedem Bildschirm auf. */
export async function walk(browser, base, path, visit, opts = {}) {
  const p = await openApp(browser, base, { query: "?guide=0", ...opts });
  for (const [label, act] of PATHS[path]) {
    if (typeof act === "string") await p.click(act);
    else if (act) await act(p);
    await settle(p);
    await visit(p, `${path}: ${label}`);
  }
  return p;
}
