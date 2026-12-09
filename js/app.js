// Fplo Lotse: die Seite. Sechs Schritte, jeder mit einer Aussage, zwei Abbildungen und der Leiste unten. Die Zahlen
// kommen aus js/engine.js, gerechnet auf dem erfundenen Fall in data/case.js. Nichts geht von selbst weiter: Jeder
// Schritt öffnet sich nur auf einen Klick oder eine Taste. Kein Speicher: Der Zustand lebt im Speicher der Seite; nur
// Vici behält vc-theme und vc-guide.
(function () {
  "use strict";
  const E = window.Engine;
  const D = window.FPLO_DATA;
  const G = window.Glossary;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = D.closure;
  const day = (iso) => E.dayWords(iso, { name: false });
  const h = (x) => E.hours(x);

  // ---- der Fall, einmal gerechnet ---------------------------------------------------------------------
  const ROWS = E.readFplo(D.fplo.text);
  const CHECK = E.check(D, ROWS);
  const FIND = CHECK.findings;
  const AFFECTED = E.affected(D);
  const MISSING = E.missingTrips(D);
  const TRIPS = E.weekendTrips(D);
  const SAT = D.weekend[0];
  const PAGES = D.fplo.pages;
  const DEADLINE = E.addDays(C.fromDay, -7 * D.fplo.deadlineWeeks);
  const EARLY = E.daysBetween(D.fplo.received, C.fromDay);
  const LATE = E.daysBetween(DEADLINE, D.fplo.received);
  const taskList = (fix) => E.tasks(D, { trainsN: ROWS.length, errorsN: FIND.length, fix: fix || "ask" });
  const HAND = E.sum(taskList("ask"), "hand");
  const aiHours = (fix) => E.sum(taskList(fix).filter((t) => fix || t.id !== "errors"), "ai");
  const BY_HAND = E.schedule(D, HAND);
  const errorTask = (fix) => taskList(fix).find((t) => t.id === "errors").ai;

  const STEPS = [
    { id: "eingang", label: "Eingang" }, { id: "lesen", label: "Lesen" }, { id: "pruefen", label: "Prüfen" },
    { id: "umplanen", label: "Umplanen" }, { id: "informieren", label: "Informieren" }, { id: "bilanz", label: "Bilanz" }
  ];
  const IDS = STEPS.map((s) => s.id);

  // ---- Zustand: nur im Speicher ---------------------------------------------------------------------------
  const fresh = () => ({ step: "eingang", reached: 0, read: false, checked: false, fix: null, rotation: null, info: null, log: [] });
  let S = fresh();
  const log = (time, who, what) => S.log.push({ time, who, what });
  const lotse = () => (S.info === "wait" ? E.schedule(D, aiHours(S.fix), { waitForAnswer: true }) : E.schedule(D, aiHours(S.fix || "ask")));

  // ---- Kennzahlen ---------------------------------------------------------------------------------------------
  function figures() {
    const hours = !S.read ? HAND : aiHours(S.fix);
    const hoursNote = !S.read ? "für diese Fplo, von Hand" : !S.fix ? (S.checked ? `${FIND.length} Fehler noch nicht geklärt` : "Fehler noch nicht geklärt") : S.fix === "ask" ? "mit Rückfrage statt Korrektur" : "Fehler selbst korrigiert";
    const errorsNote = !S.checked ? "Fplo noch nicht geprüft" : S.fix === "ask" ? "per Rückfrage gemeldet" : S.fix === "self" ? "von Ihnen korrigiert" : `in ${ROWS.length} Zeilen der Fplo`;
    const trips = !S.checked || S.rotation === "transfer" ? 0 : MISSING.length;
    const tripsNote = !S.checked ? "noch nicht abgeglichen" : S.rotation === "transfer" ? "mit Überführung am Freitag" : S.rotation === "bus" ? "Busse statt Zügen" : "nach der Fplo, Sa und So";
    const lead = S.info ? lotse() : BY_HAND;
    const leadNote = !S.info ? `von Hand: Info am ${day(BY_HAND.publish)}` : `Info am ${day(lead.publish)}`;
    return {
      "kpi-hours": { value: E.num(hours, 1), note: hoursNote },
      "kpi-errors": { value: String(S.checked ? FIND.length : 0), note: errorsNote },
      "kpi-trips": { value: String(trips), note: tripsNote },
      "kpi-lead": { value: String(lead.lead), note: leadNote }
    };
  }
  // Planerzeit und Vorlauf zeigen den Wert von Hand durchgestrichen, Fahrten ohne Fahrzeug den Wert davor;
  // Fehler gefunden ist eine Zählung und wird nicht durchgestrichen.
  const BASELINE = new Set(["kpi-hours", "kpi-lead"]);
  const UNITS = { "kpi-hours": "h", "kpi-lead": "Tage" };
  const shown = {};
  const first = {};
  /** Schreibt die Kennzahlen. mark: Eine Entscheidung hat sie bewegt; die geänderte bekommt den Marker und zeigt
   *  ihren alten Wert durchgestrichen. Zurück beim ersten Wert verschwindet der alte Wert. */
  function drawFigures(mark) {
    for (const [id, v] of Object.entries(figures())) {
      const el = $(id);
      const value = el.querySelector(".vc-stat__value");
      if (!(id in first)) first[id] = v.value;
      $(`${id}-note`).textContent = v.note;
      if (shown[id] === v.value) continue;
      const before = shown[id];
      shown[id] = v.value;
      let was = value.querySelector(".vc-stat__was");
      const old = BASELINE.has(id) ? (v.value !== first[id] ? first[id] : null) : id === "kpi-trips" && mark && before !== undefined ? before : id === "kpi-trips" && was ? undefined : null;
      if (old) {
        if (!was) { was = document.createElement("s"); was.className = "vc-stat__was"; value.prepend(was); }
        was.innerHTML = `<span class="vc-visually-hidden">vorher </span>${esc(UNITS[id] ? `${old} ${UNITS[id]}` : old)}<span class="vc-visually-hidden">, jetzt</span>`;
      } else if (was && old === null) was.remove();
      if (window.Vici && window.Vici.figure) window.Vici.figure(el, v.value, { mark: !!mark && before !== undefined });
      else value.firstChild.textContent = v.value;
    }
  }

  // ---- kleine Bausteine ------------------------------------------------------------------------------------
  const icon = (name, extra = "") => `<span class="vc-icon vc-icon--${name}${extra}" aria-hidden="true"></span>`;
  const count = (n, words, filter) => `<button type="button" class="vc-count" data-vc-open="list" aria-haspopup="dialog" data-filter="${filter}">${n}&nbsp;${words}</button>`;
  const table = (rows, cls = "") => `<div class="vc-table-wrap"><table class="vc-table vc-table--compact ${cls}"><tbody>${rows.map(([th, td, point]) => `<tr${point ? ' class="is-point"' : ""}><th scope="row">${th}</th><td>${td}</td></tr>`).join("")}</tbody></table></div>`;
  const ai = (title, body, state = "") => `<div class="vc-callout vc-callout--ai"><span class="vc-callout__cell" aria-hidden="true">${icon("sparkle")}</span><div class="vc-callout__body"><p class="vc-callout__title">${title}</p>${body}${state ? `<p class="msg-state">${icon("check", " vc-icon--xs")}${state}</p>` : ""}</div></div>`;
  const toward = (dir) => (dir === "S" ? "nach Göttingen" : "nach Hannover");
  const change = (r) => {
    const t = AFFECTED.find((x) => x.no === r.no && x.day === r.day);
    const dir = t ? t.dir : r.from === "Göttingen" ? "N" : "S";
    const after = dir === "S" ? C.south : C.north;
    const dep = r.times[`${after} ab`];
    const short = (x) => x.replace(/ \(.+\)$/, "");
    return `${toward(dir)}: Bus ${dir === "S" ? `${short(C.north)} bis ${short(C.south)}` : `${short(C.south)} bis ${short(C.north)}`}, weiter ab ${dep === undefined ? "?" : E.hhmm(dep)}`;
  };
  const shortDay = (iso) => E.fploDay(iso).slice(0, 9);

  // Grafiken werden in der Breite gezeichnet, in der sie stehen, damit ihre Schrift bei 14 px bleibt.
  const charts = new Map();
  function chartHost(id, draw) { charts.set(id, draw); return `<div class="chart" id="${id}"></div>`; }
  function drawCharts() {
    for (const [id, draw] of charts) {
      const host = $(id);
      if (!host) { charts.delete(id); continue; }
      const w = Math.max(280, Math.floor(host.getBoundingClientRect().width));
      if (host.dataset.w === String(w)) continue;
      host.dataset.w = String(w);
      host.innerHTML = draw(w);
    }
  }
  let resizeTimer = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(drawCharts, 80); });
  const tight = () => window.innerHeight < 820 && window.innerWidth >= 1000;

  /** Ein Wort im Diagramm auf einer Fläche in der Farbe des Grunds, damit keine Linie durch die Schrift läuft.
   *  Die Breite ist geschätzt (14 px Schrift, gut 7,6 px je Zeichen). */
  function tag(text, x, y, anchor, cls) {
    const wd = text.length * 7.7 + 6;
    const left = anchor === "end" ? x - wd + 3 : anchor === "middle" ? x - wd / 2 : x - 3;
    return `<rect class="lab-bg" x="${left}" y="${y - 13}" width="${wd}" height="18"/><text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${esc(text)}</text>`;
  }

  /** Zeitstrahl vom 21. Dezember bis zum Ende der Sperrung: Frist, Eingang, Dienstplan, Sperrung, und Balken. */
  function timeline(w, mode) {
    const from = "2026-12-21", to = E.addDays(C.toDay, 1);
    const span = E.daysBetween(from, to);
    const L = 8, R = 8;
    const x = (iso, frac = 0) => L + ((E.daysBetween(from, iso) + frac) / span) * (w - L - R);
    const now = E.schedule(D, aiHours(S.fix || "ask")), wait = E.schedule(D, aiHours(S.fix || "ask"), { waitForAnswer: true });
    const bars = mode === "eingang"
      ? [
          { label: `Von Hand: fertig am ${day(BY_HAND.done)}`, short: `Von Hand: ${day(BY_HAND.done)}`, a: D.fplo.received, b: E.addDays(BY_HAND.done, 1), point: !S.read },
          ...(S.read ? [{ label: `Mit dem Lotsen: fertig am ${day(lotse().done)}`, short: `Lotse: ${day(lotse().done)}`, a: D.fplo.received, b: E.addDays(lotse().done, 1), point: true }] : [])
        ]
      : [
          { label: `Von Hand: Info am ${day(BY_HAND.publish)}, ${BY_HAND.lead} Tage vorher`, short: `Von Hand: ${BY_HAND.lead} Tage`, a: BY_HAND.publish, b: C.fromDay, point: false },
          { label: `Lotse, sofort: Info am ${day(now.publish)}, ${now.lead} Tage vorher`, short: `Lotse, sofort: ${now.lead} Tage`, a: now.publish, b: C.fromDay, point: S.info !== "wait" },
          { label: `Lotse, nach Antwort: Info am ${day(wait.publish)}, ${wait.lead} Tage vorher`, short: `Lotse, nach Antwort: ${wait.lead} Tage`, a: wait.publish, b: C.fromDay, point: S.info === "wait" }
        ];
    const narrow = w < 560;
    const T = 70, row = 46, H = T + bars.length * row + 22;
    const marks = [
      { iso: DEADLINE, text: narrow ? "Frist" : `Frist ${day(DEADLINE)}`, y: 16, cls: "muted" },
      { iso: D.fplo.received, text: narrow ? "Eingang" : `Eingang ${day(D.fplo.received)}`, y: 36, cls: "pt" },
      ...(mode === "eingang" ? [{ iso: D.crew.deadline, text: narrow ? "Dienstplan" : `Dienstplan steht ${day(D.crew.deadline)}`, y: 56, cls: "muted", anchor: narrow ? "end" : "start" }] : [])
    ];
    const lines = marks.map((m) => `<line class="${m.cls === "pt" ? "limit" : "call"}" x1="${x(m.iso)}" x2="${x(m.iso)}" y1="${m.y + 4}" y2="${H - 24}"/>${tag(m.text, (m.anchor === "end" ? x(m.iso) - 4 : x(m.iso) + 4), m.y, m.anchor || "start", `lab ${m.cls}`)}`).join("");
    const closed = `<rect class="closed" x="${x(C.fromDay)}" y="${T - 10}" width="${x(to) - x(C.fromDay)}" height="${H - T - 14}"/><text class="lab muted" x="${x(to)}" y="${T - 16}" text-anchor="end">Sperrung</text>`;
    // Each bar carries its words on the line above it, ending where the bar ends, so they stay on the screen.
    const rows = bars.map((b, i) => {
      const y = T + i * row;
      const x1 = x(b.a), x2 = x(b.b);
      return `${tag(narrow ? b.short : b.label, x2, y + 12, "end", `lab${b.point ? " pt" : " muted"}`)}<rect class="${b.point ? "bar-pt" : "bar-rest"}" x="${x1}" y="${y + 18}" width="${Math.max(3, x2 - x1)}" height="14"/>`;
    }).join("");
    const ticks = ["2026-12-21", "2026-12-28", "2027-01-04", "2027-01-11"].map((d) => `<text class="ax" x="${x(d)}" y="${H - 8}" text-anchor="${d === from ? "start" : "middle"}">${E.dayWords(d, { name: false }).replace(/ (\w{3})\w*$/, " $1.")}</text>`).join("");
    const words = mode === "eingang"
      ? `Zeitstrahl: Die Frist der InfraGO für die Fplo war der ${day(DEADLINE)}. Die Fplo kam am ${day(D.fplo.received)}, ${LATE} Tage zu spät. Der Dienstplan steht am ${day(D.crew.deadline)}. Die Sperrung beginnt am ${day(C.fromDay)}. ${bars.map((b) => b.label).join(". ")}.`
      : `Zeitstrahl: Wann die Fahrgastinfo erscheint. ${bars.map((b) => b.label).join(". ")}. Die Sperrung beginnt am ${day(C.fromDay)}.`;
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="${esc(words)}">${closed}${lines}${rows}${ticks}</svg>`;
  }

  /** Die Strecke von Hannover nach Göttingen, die Sperrung hervorgehoben. */
  function lineMap(w) {
    const st = D.line.stations, run = D.line.run;
    const L = 14, R = 14, y = 34, H = 92;
    const x = (i) => L + (run[i] / run[run.length - 1]) * (w - L - R);
    const a = st.indexOf(C.north), b = st.indexOf(C.south);
    const named = new Set(w < 520 ? [0, a, b, st.length - 1] : [0, 3, a, b, 9, st.length - 1]);
    const ticks = st.map((s, i) => {
      const lab = named.has(i) ? `<text class="lab${i === a || i === b ? " pt" : " muted"}" x="${x(i)}" y="${i % 2 || i === b ? y + 34 : y - 14}" text-anchor="${i === 0 ? "start" : i === st.length - 1 ? "end" : "middle"}">${esc(w < 520 ? s.replace(/ \(.+\)$/, "") : s)}</text>` : "";
      return `<rect class="${i > a && i < b ? "stop-pt" : "stop"}" x="${x(i) - 4}" y="${y - 4}" width="8" height="8"/>${lab}`;
    }).join("");
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="${esc(`Strecke der Linie ${D.line.name} mit ${st.length} Bahnhöfen von ${st[0]} nach ${st.at(-1)}. Gesperrt ist der Abschnitt ${C.north} bis ${C.south} mit ${st[a + 1]}; dort fahren Busse, ${D.bus.minutes} Minuten.`)}">
      <line class="track" x1="${x(0)}" x2="${x(st.length - 1)}" y1="${y}" y2="${y}"/>
      <line class="track-pt" x1="${x(a)}" x2="${x(b)}" y1="${y}" y2="${y}"/>
      ${ticks}
      <text class="lab pt halo" x="${(x(a) + x(b)) / 2}" y="${y + 56}" text-anchor="middle">Sperrung, Busse ${D.bus.minutes} min</text>
    </svg>`;
  }

  /** Bildfahrplan des Samstags: Zeit nach rechts, Strecke nach unten; die drei Fehler markiert. */
  function graph(w) {
    const st = D.line.stations, run = D.line.run;
    const H = tight() ? 248 : 300, L = w < 520 ? 92 : 128, R = 12, T = 14, B = 26;
    const t0 = 5 * 60, t1 = 24 * 60 + 10;
    const x = (m) => L + ((m - t0) / (t1 - t0)) * (w - L - R);
    const y = (s) => T + (run[st.indexOf(s)] / run[run.length - 1]) * (H - T - B);
    const seg = (from, a, to, b, cls) => `<line class="${cls}" x1="${x(a)}" y1="${y(from)}" x2="${x(b)}" y2="${y(to)}"/>`;
    const trainLines = (t, cls, busCls) => {
      const s = E.split(D, t);
      return seg(s.north.from, s.north.dep, s.north.to, s.north.arr, cls) + seg(s.bus.from, s.bus.dep, s.bus.to, s.bus.arr, busCls) + seg(s.south.from, s.south.dep, s.south.to, s.south.arr, cls);
    };
    const errNo = new Map(FIND.map((f, i) => [`${f.day}/${f.no}`, i + 1]));
    let rest = "", point = "", markers = "";
    const sat = E.trains(D, SAT);
    for (const t of sat) {
      const k = errNo.get(`${t.day}/${t.no}`);
      if (!k) { rest += trainLines(t, "tt", "tt-bus"); continue; }
      const f = FIND[k - 1];
      if (f.check === "times") {
        const s = E.split(D, t);
        const wrong = ROWS.find((r) => r.no === t.no && r.day === t.day).times[`${C.south} ab`];
        point += seg(s.north.from, s.north.dep, s.north.to, s.north.arr, "tt-pt") + seg(s.bus.from, s.bus.dep, s.bus.to, s.bus.arr, "tt-pt-bus") + seg(C.south, wrong, t.to, wrong + (s.south.arr - s.south.dep), "tt-pt");
        markers += marker(x(wrong), y(C.south), k);
      } else {
        point += trainLines(t, "tt-pt", "tt-pt-bus");
        markers += marker(x(t.at[C.south]), y(C.south) - (t.dir === "N" ? 0 : 0), k);
      }
    }
    for (const f of FIND.filter((x) => x.check === "days")) {
      const ghost = { ...E.trains(D, C.fromDay).find((t) => t.no === f.no), day: SAT };
      point += trainLines(ghost, "tt-ghost", "tt-ghost");
      markers += marker(x(ghost.at[C.north]), y(C.north), FIND.indexOf(f) + 1);
    }
    const band = `<rect class="closed" x="${L}" y="${y(C.north)}" width="${w - L - R}" height="${y(C.south) - y(C.north)}"/>`;
    const names = st.filter((s, i) => [0, 3, st.indexOf(C.north), st.indexOf(C.south), 9, st.length - 1].includes(i));
    const ylab = names.map((s) => `<text class="ax${s === C.north || s === C.south ? " pt-ax" : ""}" x="${L - 8}" y="${y(s) + 5}" text-anchor="end">${esc(w < 520 ? s.replace(/ \(.+\)$/, "").replace(" Hbf", "") : s)}</text><line class="grid" x1="${L}" x2="${w - R}" y1="${y(s)}" y2="${y(s)}"/>`).join("");
    const xt = (w < 520 ? [6, 12, 18, 24] : [6, 9, 12, 15, 18, 21, 24]).map((hh) => `<text class="ax" x="${x(hh * 60)}" y="${H - 6}" text-anchor="middle">${String(hh).padStart(2, "0")}:00</text>`).join("");
    const words = `Bildfahrplan für ${E.dayWords(SAT)}: ${sat.length} Züge der Linie ${D.line.name} in Grau, zwischen ${C.north} und ${C.south} mit dem Bus. Hervorgehoben und nummeriert: ${FIND.map((f, i) => `${i + 1}, ${f.what}`).join(" ")}`;
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="${esc(words)}">${band}${ylab}${xt}${rest}${point}${markers}</svg>`;
  }
  const marker = (cx, cy, k) => `<rect class="mk" x="${cx - 10}" y="${cy - 10}" width="20" height="20"/><text class="mk-t" x="${cx}" y="${cy + 5}" text-anchor="middle">${k}</text>`;

  /** Die Fahrzeuge am Samstag: Fahrten nördlich und südlich der Sperrung, und die Fahrten ohne Fahrzeug. */
  function rotationChart(w) {
    const r = E.rotation(D, SAT, { transfer: S.rotation === "transfer" });
    const t0 = 5 * 60, t1 = 24 * 60 + 40;
    const L = w < 520 ? 104 : 168, R = 10, T = 10, row = tight() ? 34 : 40, bh = 18;
    const x = (m) => L + ((m - t0) / (t1 - t0)) * (w - L - R);
    const rows = [];
    const north = r.northRun.plan.filter((p) => p.trips.length);
    north.forEach((p) => rows.push({ name: "Fahrzeug A, nördlich", trips: p.trips, cls: "bar-rest" }));
    r.southRun.plan.forEach((p, i) => rows.push({ name: i === 0 ? "Fahrzeug B, südlich" : "Reserve, südlich", trips: p.trips, cls: i === 0 ? "bar-rest" : "bar-pt" }));
    if (r.southRun.missing.length || S.rotation !== "transfer") rows.push({ name: S.rotation === "bus" ? "Busse statt Zügen" : "Ohne Fahrzeug", trips: r.southRun.missing, cls: S.rotation === "bus" ? "bar-bus" : "bar-pt" });
    const H = T + rows.length * row + 26;
    const body = rows.map((rw, i) => {
      const y = T + i * row;
      const bars = rw.trips.map((t) => `<rect class="${rw.cls}" x="${x(t.dep)}" y="${y + (row - bh) / 2}" width="${Math.max(3, x(t.arr) - x(t.dep))}" height="${bh}"/>`).join("");
      return `<text class="lab${rw.cls === "bar-pt" ? " pt" : ""}" x="${L - 8}" y="${y + row / 2 + 5}" text-anchor="end">${esc(w < 520 ? rw.name.replace(", nördlich", " Nord").replace(", südlich", " Süd").replace("Busse statt Zügen", "Busse") : rw.name)}</text><line class="grid" x1="${L}" x2="${w - R}" y1="${y + row}" y2="${y + row}"/>${bars}${rw.trips.length ? "" : `<text class="lab muted" x="${L + 6}" y="${y + row / 2 + 5}">keine</text>`}`;
    }).join("");
    const xt = (w < 520 ? [6, 12, 18, 24] : [6, 9, 12, 15, 18, 21, 24]).map((hh) => `<text class="ax" x="${x(hh * 60)}" y="${H - 6}" text-anchor="middle">${String(hh).padStart(2, "0")}:00</text>`).join("");
    const words = `Fahrzeuge am ${E.dayWords(SAT)}: ${rows.map((rw) => `${rw.name}, ${rw.trips.length} Fahrten`).join("; ")}.`;
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="${esc(words)}">${body}${xt}</svg>`;
  }

  /** Planerzeit je Aufgabe, von Hand und mit dem Lotsen. */
  function hoursChart(w) {
    const list = taskList(S.fix || "ask");
    const L = w < 520 ? 150 : 230, R = 64, row = tight() ? 40 : 46, T = 6;
    const max = Math.max(...list.map((t) => t.hand));
    const x = (v) => (v / max) * (w - L - R);
    const H = T + list.length * row + 4;
    const body = list.map((t, i) => {
      const y = T + i * row;
      return `<text class="lab" x="${L - 10}" y="${y + 16}" text-anchor="end">${esc(w < 520 ? t.name.replace("Mit dem Fahrplan abgleichen", "Abgleichen").replace("Fahrzeuge und Dienste umplanen", "Umplanen").replace("Fplo lesen und übertragen", "Lesen, übertragen") : t.name)}</text>
        <rect class="bar-rest" x="${L}" y="${y + 4}" width="${Math.max(2, x(t.hand))}" height="14"/><text class="ax" x="${L + x(t.hand) + 6}" y="${y + 16}">${h(t.hand)}</text>
        <rect class="bar-pt" x="${L}" y="${y + 21}" width="${Math.max(2, x(t.ai))}" height="14"/><text class="lab pt" x="${L + Math.max(2, x(t.ai)) + 6}" y="${y + 33}">${h(t.ai)}</text>`;
    }).join("");
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="${esc(`Planerzeit je Aufgabe, von Hand und mit dem Lotsen. ${list.map((t) => `${t.name}: ${h(t.hand)} von Hand, ${h(t.ai)} mit dem Lotsen.`).join(" ")}`)}">${body}</svg>`;
  }

  /** Die Seite der Fplo, auf der der Lotse gerade liest: der Kopf und vier Züge, einer davon hervorgehoben. */
  function fploPage() {
    const head = D.fplo.text.split("\n\n")[0];
    const at = 5;
    const blocks = ROWS.slice(at - 1, at + 1);
    return `<div class="doc" role="group" aria-label="${esc(`Seite 1 von ${PAGES} der Fplo als Datei: der Kopf mit Baumaßnahme, Sperrung und Ersatzverkehr, darunter ein Block je Zug. Der Lotse liest den Block von Zug ${ROWS[at].no}.`)}">
      <p class="doc-page" aria-hidden="true">Seite 1 von ${PAGES}</p>
      <pre class="doc-head" data-vc-verbatim>${esc(head)}</pre>
      ${blocks.map((r, i) => `<pre class="doc-block${i === 1 ? " is-point" : ""}" data-vc-verbatim>${esc(r.text)}</pre>`).join("")}
      <p class="doc-more" aria-hidden="true">… ${ROWS.length - at - 1} weitere Züge auf den Seiten 2 bis ${PAGES}</p>
    </div>`;
  }

  // ---- die Schritte ---------------------------------------------------------------------------------------------
  // Jeder liefert { claim: [davor, Marker, danach], stage, story, bar }. Kurze Sätze, eine Handlung je Satz.
  const VIEWS = {
    eingang() {
      const list = taskList("ask");
      const rows = list.map((t) => `<tr><th scope="row">${t.name}</th><td class="vc-num">${h(t.hand)}</td>${S.read ? `<td class="vc-num">${t.id === "errors" ? "offen" : h(t.ai)}</td>` : ""}</tr>`).join("");
      const sumRow = `<tr class="sum is-point"><th scope="row">Zusammen</th><td class="vc-num">${h(HAND)}</td>${S.read ? `<td class="vc-num">${h(aiHours(null))}</td>` : ""}</tr>`;
      const mail = `<p class="mail">${icon("mail", " vc-icon--sm")}<span>Von der InfraGO am ${E.dayWords(D.fplo.received)}, ${D.fplo.receivedAt} Uhr: Fplo ${D.fplo.number}, ${PAGES} Seiten, für Linie ${D.line.name}</span></p>`;
      return {
        claim: S.read ? ["Mit dem Lotsen braucht die Fplo ", h(aiHours(null)), "."] : ["Die Fplo kommt ", `${LATE} Tage`, " nach der Frist."],
        stage: { title: "Fristen bis zur Sperrung", html: chartHost("chart-time", (w) => timeline(w, "eingang")) + mail, source: `Quelle: erfundener Fall. Annahmen: Die Fplo ist drei Wochen vor der Baustelle fällig, eine Planerin hat ${D.effort.hoursPerDay} h am Tag für sie.` },
        story: { title: S.read ? "Die Arbeit an der Fplo, von Hand und mit dem Lotsen" : "Die Arbeit an der Fplo, von Hand", html: `<div class="vc-table-wrap"><table class="vc-table vc-table--compact work"><thead><tr><th scope="col">Aufgabe</th><th scope="col" class="vc-num">Von Hand</th>${S.read ? '<th scope="col" class="vc-num">Lotse</th>' : ""}</tr></thead><tbody>${rows}${sumRow}</tbody></table></div>`, source: `Quelle: erfundene Fplo mit ${ROWS.length} Zügen. Die Minuten je Zug sind Annahmen, siehe So geht’s.` },
        bar: S.read
          ? { text: `Der Lotse hat ${ROWS.length} Züge gelesen. Weiter zu seiner Liste.`, actions: [next("lesen")] }
          : { text: "Geben Sie die Fplo dem Lotsen. Er liest sie und schätzt die Arbeit.", actions: [{ id: "act-read", label: "Fplo einlesen lassen", icon: "sparkle", primary: true, run: () => { S.read = true; log("08:35", "Sie", "Fplo an den Lotsen gegeben"); log("08:36", "Lotse", `${ROWS.length} Züge aus ${PAGES} Seiten gelesen`); unlock(1); } }] }
      };
    },

    lesen() {
      const sample = ROWS.slice(4, 7);
      const list = `<div class="vc-table-wrap"><table class="vc-table vc-table--compact rows"><thead><tr><th scope="col">Tag</th><th scope="col">Zug</th><th scope="col">Was der Lotse liest</th></tr></thead><tbody>${sample.map((r, i) => `<tr${i === 1 ? ' class="is-point"' : ""}><td>${shortDay(r.day)}</td><th scope="row">${r.no}</th><td>${esc(change(r))}</td></tr>`).join("")}</tbody></table></div>`;
      const found = S.checked ? `<p class="counts">Der Abgleich mit dem Fahrplan: ${count(FIND.length, "Fehler", "errors")} und ${count(MISSING.length, "Fahrten ohne Fahrzeug", "missing")}.</p>` : "";
      return {
        claim: S.checked ? ["Der Abgleich findet ", `${FIND.length} Fehler`, " in der Fplo."] : [`Aus ${PAGES} Seiten werden `, `${ROWS.length} Zeilen`, ", eine je Zug."],
        stage: { title: "Die Fplo, wie sie ankommt", html: fploPage(), source: "Quelle: erfundene Fplo im Aufbau der heutigen Datei, ein Block je Zug." },
        story: { title: "Die Strecke und die Liste des Lotsen", html: chartHost("chart-line", lineMap) + `<p class="counts">Der Lotse hat ${count(ROWS.length, "Zugfahrten", "all")} gelesen, an ${new Set(ROWS.map((r) => r.day)).size} Tagen. Drei davon:</p>` + list + found, source: "Quelle: die Liste des Lotsen aus der erfundenen Fplo. Bahnhöfe echt, Fahrzeiten erfunden." },
        bar: S.checked
          ? { text: `Abgleich fertig: ${FIND.length} Fehler und ${MISSING.length} Fahrten ohne Fahrzeug.`, actions: [next("pruefen")] }
          : { text: `Lassen Sie die ${ROWS.length} Zeilen mit dem eigenen Fahrplan abgleichen.`, actions: [{ id: "act-check", label: "Mit dem Fahrplan abgleichen", icon: "search", primary: true, run: () => { S.checked = true; log("08:40", "Sie", "Abgleich mit dem Fahrplan gestartet"); log("08:41", "Lotse", `${FIND.length} Fehler und ${MISSING.length} Fahrten ohne Fahrzeug gefunden`); unlock(2); } }] }
      };
    },

    pruefen() {
      const checks = `<div class="vc-table-wrap"><table class="vc-table vc-table--compact checks"><thead><tr><th scope="col" class="ck"><span class="vc-visually-hidden">Ergebnis</span></th><th scope="col">Prüfung</th><th scope="col">Ergebnis</th></tr></thead><tbody>${CHECK.checks.map((c) => `<tr${c.found ? ' class="is-flag"' : ""}><td class="ck">${icon(c.found ? "warning" : "success")}</td><th scope="row">${c.name}</th><td>${c.found ? `${c.found} Fehler` : "in Ordnung"}</td></tr>`).join("")}</tbody></table></div>`;
      const finds = `<p class="counts">Diese Fehler meldet der Lotse der InfraGO:</p><ol class="finds">${FIND.map((f) => `<li>${esc(f.what)}</li>`).join("")}</ol>`;
      const query = `<pre class="draft" data-vc-verbatim>${esc(`An: InfraGO, Fahrplan Region Nord\nBetreff: Rückfrage zur Fplo ${D.fplo.number}, Linie ${D.line.name}\n\n${FIND.map((f, i) => `${i + 1}. ${f.ask}`).join("\n")}\n\nBitte senden Sie die korrigierten Zeilen. Danke.\n${D.operator}, Fahrplanung`)}</pre>`;
      const state = S.fix === "ask" ? "Von Ihnen freigegeben und gesendet um 08:50." : S.fix === "self" ? "Nicht gesendet. Sie korrigieren die drei Zeilen selbst." : "";
      return {
        claim: S.fix === "ask" ? ["Die Rückfrage kostet Sie ", h(errorTask("ask")), "."] : S.fix === "self" ? ["Selbst korrigieren kostet ", h(errorTask("self")), "."] : ["Die Fplo hat ", `${FIND.length} Fehler`, ", der Lotse fragt nach."],
        stage: { title: `Bildfahrplan, ${E.dayWords(SAT)}`, html: chartHost("chart-graph", graph) + `<ul class="legend"><li><span class="key key--rest" aria-hidden="true"></span>Zug laut eigenem Fahrplan</li><li><span class="key key--bus" aria-hidden="true"></span>Bus in der Sperrung</li><li><span class="key key--pt" aria-hidden="true"></span>Fehler 1 bis ${FIND.length}</li><li><span class="key key--ghost" aria-hidden="true"></span>Steht in der Fplo, fährt samstags aber nicht</li></ul>`, source: "Quelle: eigener Fahrplan und Fplo, beide erfunden. Die Zeit läuft nach rechts, die Strecke nach unten." },
        story: { title: "Fünf Prüfungen, drei Fehler und die Rückfrage", html: checks + finds + ai("Rückfrage an die InfraGO, geschrieben von der KI", query, state), source: "Quelle: der Abgleich des Lotsen. Die Fragen schreibt die KI, Sie geben sie frei." },
        bar: S.fix
          ? { text: S.fix === "ask" ? "Rückfrage gesendet. Weiter zu den Fahrzeugen." : "Sie korrigieren selbst. Weiter zu den Fahrzeugen.", actions: [next("umplanen"), undo()] }
          : { text: "Senden Sie die Rückfrage des Lotsen, oder korrigieren Sie selbst.", actions: [
              { id: "act-ask", label: "Rückfrage senden", icon: "mail", primary: true, run: () => { S.fix = "ask"; log("08:50", "Sie", "Rückfrage der KI an die InfraGO freigegeben und gesendet"); unlock(3); } },
              { id: "act-self", label: "Selbst korrigieren", run: () => { S.fix = "self"; log("08:50", "Sie", "Die drei Fehler selbst korrigiert"); unlock(3); } }
            ] }
      };
    },

    umplanen() {
      const r = E.rotation(D, SAT);
      const proposal = `<p>Ein Reservefahrzeug fährt am ${E.dayWords(D.repair.day)} um ${D.repair.dep} leer von ${D.repair.from} nach ${D.repair.to}, also vor der Sperrung. Die Trasse dafür bestellen Sie bei der InfraGO. Dann fahren südlich der Sperrung zwei Fahrzeuge, und alle ${TRIPS} Fahrten am Wochenende haben einen Zug.</p><p>Die Überführung braucht eine Schicht mehr. Der Dienstplan steht am ${day(D.crew.deadline)}, heute ist der ${day(D.fplo.received)}.</p>`;
      const state = S.rotation === "transfer" ? "Von Ihnen freigegeben um 09:05. Der Dienstplan bekommt die Schicht." : S.rotation === "bus" ? "Nicht freigegeben. Busse fahren die Fahrten." : "";
      return {
        claim: S.rotation === "transfer" ? ["Alle ", `${TRIPS} Fahrten`, " haben einen Zug."] : S.rotation === "bus" ? ["Für ", `${MISSING.length} Fahrten`, " fahren Busse."] : ["Für ", `${MISSING.length} Fahrten`, " fehlt ein Fahrzeug."],
        stage: { title: `Fahrzeuge am ${E.dayWords(SAT)}`, html: chartHost("chart-rot", rotationChart) + `<p class="stage-note">Nördlich der Sperrung reicht ein Fahrzeug. Südlich steht nur eines: ${r.southRun.missing.length} Fahrten am Samstag und ${MISSING.length - r.southRun.missing.length} am Sonntag, zusammen ${count(MISSING.length, "Fahrten", "missing")} ohne Zug.</p>`, source: `Quelle: erfundener Umlaufplan. Wendezeit ${D.vehicles.turn} min; der Sonntag sieht gleich aus.` },
        story: { title: "Der Vorschlag des Lotsen", html: ai("Vorschlag der KI", proposal, state), source: "Quelle: der Lotse plant die Fahrzeuge neu. Sie geben frei, der Dienstplan folgt." },
        bar: S.rotation
          ? { text: S.rotation === "transfer" ? "Überführung freigegeben. Weiter zur Fahrgastinfo." : "Busse fahren. Weiter zur Fahrgastinfo.", actions: [next("informieren"), undo()] }
          : { text: "Geben Sie die Überführung frei, oder lassen Sie Busse fahren.", actions: [
              { id: "act-transfer", label: "Überführung freigeben", icon: "check", primary: true, run: () => { S.rotation = "transfer"; log("09:05", "Sie", `Überführung am ${day(D.repair.day)} freigegeben`); unlock(4); } },
              { id: "act-bus", label: "Busse statt Zügen", run: () => { S.rotation = "bus"; log("09:05", "Sie", `${MISSING.length} Fahrten an Busse gegeben`); unlock(4); } }
            ] }
      };
    },

    informieren() {
      const now = E.schedule(D, aiHours(S.fix || "ask"));
      const wait = E.schedule(D, aiHours(S.fix || "ask"), { waitForAnswer: true });
      const open = S.fix === "self" ? 0 : FIND.filter((f) => f.check !== "days").length;
      const firm = AFFECTED.length - open;
      const app = `Bauarbeiten zwischen ${C.north} und ${C.south}: von ${E.dayWords(C.fromDay)}, ${C.from} Uhr, bis ${E.dayWords(C.toDay)}, ${C.to} Uhr. Busse ersetzen die Züge der Linie ${D.line.name} und brauchen ${D.bus.minutes} Minuten. Richtung ${D.line.stations.at(-1)} fahren die Züge ab ${C.south} ${D.bus.late} Minuten später, Richtung ${D.line.stations[0].replace(/ Hbf$/, "")} ab ${C.north}.`;
      const sign = `Liebe Fahrgäste, wegen Bauarbeiten fahren von Freitagabend, ${day(C.fromDay)}, bis Montag, ${day(C.toDay)}, ${C.to} Uhr, zwischen ${C.north} und ${C.south} Busse. Die Busse halten auch in ${D.line.stations.slice(D.line.stations.indexOf(C.north) + 1, D.line.stations.indexOf(C.south)).join(" und ")}. Bitte planen Sie ${D.bus.late} Minuten mehr ein. Ihre ${D.operator}`;
      const body = `<p class="draft-h">Auskunft und App</p><p class="draft-t" data-vc-verbatim>${esc(app)}</p><p class="draft-h">Aushang am Bahnsteig</p><p class="draft-t" data-vc-verbatim>${esc(sign)}</p>`;
      const state = S.info === "now" ? `Von Ihnen freigegeben um 09:20, erscheint am ${day(now.publish)}.` : S.info === "wait" ? `Wartet auf die InfraGO, erscheint am ${day(wait.publish)}.` : "";
      const note = `<p class="counts">${firm} von ${AFFECTED.length} Zügen bekommen ihre neuen Zeiten in der Auskunft.${open ? ` Für ${count(open, open === 1 ? "Zug" : "Züge", "open")} folgen die Zeiten nach der Antwort der InfraGO.` : ""}</p>`;
      const lead = S.info === "wait" ? wait.lead : now.lead;
      return {
        claim: S.info === "now" ? ["Die Fahrgäste erfahren es ", `${now.lead} Tage`, " vorher."] : S.info === "wait" ? ["Mit Warten erfahren sie es ", `${wait.lead} Tage`, " vorher."] : ["Fahrgäste können es ", `${lead} Tage`, " vorher wissen."],
        stage: { label: "Was die Entscheidung bewirkt", title: "Wann die Fahrgäste es erfahren", html: chartHost("chart-info", (w) => timeline(w, "informieren")), source: `Quelle: erfundener Fall. Annahmen: Die Info erscheint am Arbeitstag nach der Freigabe; die InfraGO antwortet nach ${D.effort.answerDays} Arbeitstagen.` },
        story: { title: "Die Texte des Lotsen", html: note + ai("Fahrgastinfo, geschrieben von der KI", body, state), source: "Quelle: die Texte schreibt die KI aus der geprüften Liste. Sie geben sie frei." },
        bar: S.info
          ? { text: S.info === "now" ? "Texte freigegeben. Weiter zur Bilanz." : "Die Texte warten auf die Antwort. Weiter zur Bilanz.", actions: [next("bilanz"), undo()] }
          : { text: "Geben Sie die Texte frei, oder warten Sie auf die InfraGO.", actions: [
              { id: "act-publish", label: "Freigeben und veröffentlichen", icon: "megaphone", primary: true, run: () => { S.info = "now"; log("09:20", "Sie", "Fahrgastinfo der KI freigegeben"); unlock(5); } },
              { id: "act-wait", label: "Auf die Antwort warten", run: () => { S.info = "wait"; log("09:20", "Sie", "Fahrgastinfo bis zur Antwort der InfraGO zurückgehalten"); unlock(5); } }
            ] }
      };
    },

    bilanz() {
      const now = lotse();
      const saved = HAND - aiHours(S.fix || "ask");
      const gained = now.lead - BY_HAND.lead;
      const rows = [
        ["Arbeit fertig", day(BY_HAND.done), day(now.done)],
        ["Dienstplan bis " + day(D.crew.deadline), BY_HAND.crewOk ? "eingehalten" : "verpasst", now.crewOk ? "eingehalten" : "verpasst"],
        ["Fehler gemeldet", `${FIND.length}, am ${day(E.schedule(D, taskList("ask").filter((t) => t.id === "read" || t.id === "check").reduce((x, t) => x + t.hand, 0)).done)}`, S.fix === "ask" ? `${FIND.length}, am ${day(D.fplo.received)}` : S.fix === "self" ? "selbst korrigiert" : "noch offen"],
        ["Fahrten ohne Fahrzeug", `${MISSING.length}, Busse statt Zügen`, S.rotation === "transfer" ? "0" : `${MISSING.length}, Busse statt Zügen`],
        ["Fahrgastinfo", `${day(BY_HAND.publish)}, ${BY_HAND.lead} Tage vorher`, `${day(now.publish)}, ${now.lead} Tage vorher`]
      ];
      const tbl = `<div class="vc-table-wrap"><table class="vc-table vc-table--compact sum-table"><thead><tr><th scope="col"><span class="vc-visually-hidden">Was</span></th><th scope="col">Von Hand</th><th scope="col">Mit dem Lotsen</th></tr></thead><tbody>${rows.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join("")}</tbody></table></div>`;
      const limit = `<div class="vc-callout"><span class="vc-callout__cell" aria-hidden="true">${icon("info")}</span><div class="vc-callout__body"><p class="vc-callout__title">Was der Lotse nicht löst</p><p>Die Fplo muss trotzdem pünktlich und richtig kommen. Nach eigener Aussage liefert die InfraGO bis Ende Januar 2027 nur 62 % der Baufahrpläne, bis Ende Februar 81 %. Das ändert der Lotse nicht.</p></div></div>`;
      const days = gained === 1 ? "1 Tag" : `${gained} Tage`;
      return {
        claim: gained > 0 ? ["", `${h(saved)} weniger`, ` Arbeit, Info ${days} früher.`] : ["", `${h(saved)} weniger`, " Arbeit für die Planung."],
        stage: { label: "Was die Planung kostet", title: "Planerzeit je Aufgabe, in Stunden", html: chartHost("chart-hours", hoursChart) + `<ul class="legend"><li><span class="key key--rest" aria-hidden="true"></span>Von Hand, zusammen ${h(HAND)}</li><li><span class="key key--pt" aria-hidden="true"></span>Mit dem Lotsen, zusammen ${h(aiHours(S.fix || "ask"))}</li></ul>`, source: "Quelle: erfundener Fall. Die Minuten je Zug und je Fehler stehen in So geht’s." },
        story: { title: "Was sich ändert, und was bleibt", html: tbl + limit, source: "Quelle: Pressemitteilung von Die Güterbahnen und mofair, 9. Dezember 2026; sonst erfundener Fall." },
        bar: { text: "Das ist die Bilanz. Beginnen Sie von vorn und entscheiden Sie anders.", actions: [{ id: "act-again", label: "Von vorn beginnen", icon: "refresh", run: restart }] }
      };
    }
  };

  const next = (id) => ({ id: "act-next", label: `Weiter: ${STEPS[IDS.indexOf(id)].label}`, icon: "arrow-right", primary: true, run: () => { unlock(IDS.indexOf(id)); go(id, true); } });
  // Rückgängig nimmt die Entscheidung dieses Schritts und alle späteren zurück und schließt die Schritte danach.
  const LATER = { pruefen: ["fix", "rotation", "info"], umplanen: ["rotation", "info"], informieren: ["info"] };
  const undo = () => ({ id: "act-undo", label: "Entscheidung ändern", icon: "arrow-left", run: () => {
    for (const k of LATER[S.step]) S[k] = null;
    S.reached = IDS.indexOf(S.step);
    log(S.log.at(-1)?.time || "", "Sie", "Entscheidung zurückgenommen");
  } });
  function unlock(i) { S.reached = Math.max(S.reached, i); }

  // ---- einen Schritt zeichnen ----------------------------------------------------------------------------------
  function setClaim([before, mark, after]) { $("claim").innerHTML = `${esc(before)}<mark>${esc(mark)}</mark>${esc(after)}`; }
  function setBar({ text, actions }, focusBar) {
    $("move-text").textContent = text;
    const box = $("move-actions");
    box.replaceChildren(...actions.map((a) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = a.id;
      btn.className = `vc-button${a.primary ? " vc-attention" : " vc-button--secondary"}`;
      if (a.icon) btn.insertAdjacentHTML("afterbegin", icon(a.icon));
      btn.append(a.label);
      btn.addEventListener("click", () => { a.run(); render(true); });
      return btn;
    }));
    if (focusBar) (box.querySelector(".vc-attention") || box.querySelector("button"))?.focus({ preventScroll: true });
  }
  function drawLog() {
    if (!S.log.length) return "";
    return `<details class="log"><summary>Protokoll, ${S.log.length} ${S.log.length === 1 ? "Eintrag" : "Einträge"}</summary><ol>${S.log.map((l) => `<li><time>${l.time}</time> ${esc(l.who)}: ${esc(l.what)}</li>`).join("")}</ol></details>`;
  }

  let lastStep = null;
  /** Zeichnet den Schritt aus dem Zustand. moved: Eine Handlung hat ihn verändert. */
  function render(moved) {
    const at = IDS.indexOf(S.step);
    const v = VIEWS[S.step]();
    document.body.dataset.step = S.step;
    setClaim(v.claim);
    $("relation").hidden = at !== 0;
    const n = at + 1;
    $("stage-no").textContent = `Abbildung ${n}.1`;
    $("story-no").textContent = `Abbildung ${n}.2`;
    $("stage-title").textContent = v.stage.title;
    $("stage-label").textContent = v.stage.label || "Was Fplo und Fahrplan zeigen";
    $("story-title").textContent = v.story.title;
    const openDetails = [...document.querySelectorAll("#body details[open]")].map((d) => d.className);
    $("stage-body").innerHTML = v.stage.html;
    $("story-body").innerHTML = v.story.html + drawLog();
    for (const d of document.querySelectorAll("#body details")) if (openDetails.includes(d.className)) d.open = true;
    $("stage-source").textContent = v.stage.source;
    $("story-source").textContent = v.story.source;
    drawCharts();
    const barFocus = moved && $("move").contains(document.activeElement);
    setBar(v.bar, barFocus || (moved && document.activeElement === document.body));
    G.writeOut([document.querySelector(".head-text"), $("body"), $("move")]);
    for (const li of document.querySelectorAll("#steps .vc-step")) {
      const k = IDS.indexOf(li.dataset.step);
      const b = li.querySelector("button");
      li.classList.toggle("vc-step--current", k === at);
      li.classList.toggle("vc-step--done", k !== at && k < S.reached);
      if (k === at) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      b.disabled = k > S.reached;
    }
    drawFigures(moved);
    if (lastStep !== S.step) announce(`Schritt ${n} von ${IDS.length}, ${STEPS[at].label}. ${$("claim").innerText}`);
    else if (moved) announce(`${$("claim").innerText} ${$("move-text").textContent}`);
    lastStep = S.step;
  }
  function announce(t) { $("announce").textContent = t; }

  /** Öffnet einen Schritt. Ein Schritt öffnet sich erst, wenn der davor erledigt ist: Nichts springt voraus. */
  function go(id, byPerson) {
    const k = IDS.indexOf(id);
    if (k < 0 || k > S.reached) return;
    if (id !== S.step && window.Vici && window.Vici.figure) for (const el of document.querySelectorAll(".vc-figures [data-vc-changed]")) window.Vici.figure(el, undefined, { mark: false });
    S.step = id;
    render(byPerson);
    const url = new URL(location.href);
    if (k === 0) url.searchParams.delete("step"); else url.searchParams.set("step", id);
    history.replaceState(null, "", url);
    if (byPerson) { $("body").scrollTop = 0; $("claim").focus({ preventScroll: true }); }
  }

  function restart() {
    S = fresh();
    for (const k of Object.keys(shown)) delete shown[k];
    for (const id of Object.keys(first)) { const s = $(id).querySelector(".vc-stat__was"); if (s) s.remove(); }
    go("eingang", true);
  }

  /** Ein Link auf einen Schritt (?step=umplanen) öffnet ihn mit allen Schritten davor so erledigt, wie die Anleitung sie zeigt. */
  function openAt(id) {
    const k = IDS.indexOf(id);
    if (k >= 1) { S.read = true; log("08:35", "Sie", "Fplo an den Lotsen gegeben"); log("08:36", "Lotse", `${ROWS.length} Züge aus ${PAGES} Seiten gelesen`); }
    if (k >= 2) { S.checked = true; log("08:40", "Sie", "Abgleich mit dem Fahrplan gestartet"); log("08:41", "Lotse", `${FIND.length} Fehler und ${MISSING.length} Fahrten ohne Fahrzeug gefunden`); }
    if (k >= 3) { S.fix = "ask"; log("08:50", "Sie", "Rückfrage der KI an die InfraGO freigegeben und gesendet"); }
    if (k >= 4) { S.rotation = "transfer"; log("09:05", "Sie", `Überführung am ${day(D.repair.day)} freigegeben`); }
    if (k >= 5) { S.info = "now"; log("09:20", "Sie", "Fahrgastinfo der KI freigegeben"); }
    S.reached = Math.max(0, k);
    S.step = k >= 0 ? id : "eingang";
  }

  // ---- Bedienung ---------------------------------------------------------------------------------------------
  for (const li of document.querySelectorAll("#steps .vc-step")) li.querySelector("button").addEventListener("click", () => go(li.dataset.step, true));
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector("dialog[open]")) return;
    const t = e.target;
    if (!(t === document.body || t === document.documentElement || t.id === "claim" || t.id === "main" || (t.closest && t.closest("#steps")))) return;
    const at = IDS.indexOf(S.step);
    let to = null;
    if (e.key === "ArrowRight" || e.key === "PageDown") to = IDS[at + 1];
    else if (e.key === "ArrowLeft" || e.key === "PageUp") to = IDS[at - 1];
    else if (e.key === "Home") to = IDS[0];
    if (!to || IDS.indexOf(to) > S.reached) return;
    e.preventDefault();
    go(to, true);
  });
  // Zahlen öffnen, was sie zählen.
  document.addEventListener("click", (e) => {
    const c = e.target.closest && e.target.closest(".vc-count[data-filter]");
    if (c) fillList(c.dataset.filter);
  }, true);
  function fillList(filter) {
    let title, head, rows;
    if (filter === "missing") {
      title = `Fahrten ohne Fahrzeug: ${MISSING.length}`;
      head = ["Tag", "Zug", "Fahrt"];
      rows = MISSING.map((m) => [shortDay(m.day), `${m.no} ${toward(m.dir)}`, `${m.from} ${E.hhmm(m.dep)} bis ${m.to} ${E.hhmm(m.arr)}`]);
    } else if (filter === "errors" || filter === "open") {
      const list = FIND.filter((f) => filter === "errors" || f.check !== "days");
      title = filter === "errors" ? `Fehler in der Fplo: ${list.length}` : `Züge mit offenen Zeiten: ${list.length}`;
      head = ["Tag", "Zug", "Fehler"];
      rows = list.map((f) => [shortDay(f.day), String(f.no), f.what]);
    } else {
      title = `Zugfahrten in der Fplo: ${ROWS.length}`;
      head = ["Tag", "Zug", "Was sich ändert"];
      rows = ROWS.map((r) => [shortDay(r.day), `${r.no} ${toward(r.from === "Göttingen" ? "N" : "S")}`, change(r)]);
    }
    $("list-title").textContent = title;
    $("list-body").innerHTML = `<div class="vc-table-wrap"><table class="vc-table vc-table--compact"><thead><tr>${head.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${rows.map(([a, b, c]) => `<tr><td>${esc(a)}</td><th scope="row">${esc(b)}</th><td>${esc(c)}</td></tr>`).join("")}</tbody></table></div><p class="vc-help">Erfundene Daten der Weserbergbahn.</p>`;
  }
  // Schließt die Anleitung beim Start, nimmt die Aussage den Fokus, damit der erste Tab in den Schritt führt.
  $("guide").addEventListener("close", () => setTimeout(() => {
    const idle = !document.activeElement || document.activeElement === document.body || document.activeElement === document.documentElement;
    if (idle && !document.querySelector("dialog[open]")) $("claim").focus({ preventScroll: true });
  }, 0));

  // ---- Start ----------------------------------------------------------------------------------------------------
  const asked = new URL(location.href).searchParams.get("step");
  if (asked && IDS.includes(asked)) openAt(asked);
  render(false);
  document.documentElement.dataset.boot = "ready";
  const boot = $("boot");
  boot.dataset.state = "done";
  setTimeout(() => boot.remove(), reduced() ? 0 : 300);

  // Für die Tests: die Sicht der Engine auf den Fall, nur lesend.
  window.FploLotse = { state: () => JSON.parse(JSON.stringify(S)), figures, ids: IDS };
})();
