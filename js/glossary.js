// Every short form Fplo Lotse shows, with its long form and where it comes from. js/app.js writes each one out
// where it first appears on a step (writeOut); history/run-checks.mjs holds every screen to that and to this list.
// NAMES lists words that only look like short forms.
(function (root) {
  "use strict";
  const GLOSSARY = [
    { term: "InfraGO", long: "Netzgesellschaft der Deutschen Bahn", source: "DB InfraGO AG, die Infrastrukturbetreiberin der Deutschen Bahn (dbinfrago.com)" }
  ];
  const NAMES = [];
  // Inside these, a source's words stand as written: the Fplo, the drafts of the assistant, quotations.
  const SKIP = "script, style, pre, code, svg, q, blockquote, cite, [data-vc-verbatim], [hidden], .vc-visually-hidden, [aria-hidden=\"true\"]";
  /** Writes each short form out where it first appears in parts, in reading order: "InfraGO (long form)". */
  function writeOut(parts) {
    const seen = new Set();
    for (const part of parts.filter(Boolean)) {
      const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      const nodes = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
      for (const node of nodes) for (const g of GLOSSARY) {
        if (seen.has(g.term)) continue;
        const m = new RegExp(`(?<![\\p{L}\\p{N}])${g.term}(?![\\p{L}\\p{N}])`, "u").exec(node.nodeValue);
        if (!m) continue;
        seen.add(g.term);
        const at = m.index + g.term.length;
        if (/^[\p{L}\p{N}-]*\s?\(/u.test(node.nodeValue.slice(at))) continue;
        node.nodeValue = `${node.nodeValue.slice(0, at)} (${g.long})${node.nodeValue.slice(at)}`;
      }
    }
  }
  const api = { GLOSSARY, NAMES, writeOut };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Glossary = api;
})(typeof window !== "undefined" ? window : globalThis);
