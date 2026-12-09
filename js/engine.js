// Fplo Lotse: the engine. Pure functions over the synthetic case in data/case.js, the same in the browser
// (window.Engine) and in Node (module.exports), so tests/engine.mjs can recount every figure the page shows.
//
// The case: line R2 of the fictional railway undertaking Weserbergbahn runs Hannover Hbf to Göttingen. From
// Friday 15 January 2027, 22:30 to Monday 18 January, 04:30, InfraGO closes the line between Alfeld (Leine) and
// Kreiensen. Its Fahrplananordnung (Fplo) for the trains this touches arrives on 6 January, 12 days after its own
// deadline (three weeks before the works). The engine
//   - builds the timetable and finds the trains the closure touches,
//   - reads the Fplo, as the assistant does, into one row a train,
//   - checks the rows against the timetable (times, missing trains, running days),
//   - splits every train at the closure and counts the trips no vehicle can run, then repairs that,
//   - sums the planner's hours and turns them into working days and the passenger information's lead time.
(function (root) {
  "use strict";

  // ---- time and dates --------------------------------------------------------------------------------
  const min = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const hhmm = (m) => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
  const DAY = 86400000;
  const date = (iso) => new Date(`${iso}T00:00:00Z`);
  const iso = (d) => d.toISOString().slice(0, 10);
  const WEEKDAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  const SHORT_DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const weekday = (isoDay) => date(isoDay).getUTCDay();
  /** "Mittwoch, 6. Januar" */
  const dayWords = (isoDay, { year = false, name = true } = {}) => { const d = date(isoDay); return `${name ? `${WEEKDAYS[d.getUTCDay()]}, ` : ""}${d.getUTCDate()}. ${MONTHS[d.getUTCMonth()]}${year ? ` ${d.getUTCFullYear()}` : ""}`; };
  /** "Sa 16.01.2027", as the Fplo writes a day */
  const fploDay = (isoDay) => { const d = date(isoDay); return `${SHORT_DAYS[d.getUTCDay()]} ${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${d.getUTCFullYear()}`; };
  const addDays = (isoDay, n) => iso(new Date(date(isoDay).getTime() + n * DAY));
  const daysBetween = (a, b) => Math.round((date(b) - date(a)) / DAY);
  const isWorkday = (isoDay) => { const w = weekday(isoDay); return w >= 1 && w <= 5; };
  /** The n-th working day after isoDay (n = 0: isoDay itself if it is one). */
  function addWorkdays(isoDay, n) {
    let d = isoDay;
    while (!isWorkday(d)) d = addDays(d, 1);
    for (let k = 0; k < n; k++) { d = addDays(d, 1); while (!isWorkday(d)) d = addDays(d, 1); }
    return d;
  }
  /** The working day on which `hours` of work end, starting on isoDay with `perDay` hours a day for it. */
  const finishDay = (isoDay, hours, perDay) => addWorkdays(isoDay, Math.max(0, Math.ceil(hours / perDay - 1e-9) - 1));

  // ---- numbers in German -------------------------------------------------------------------------------
  const num = (x, digits = 0) => x.toLocaleString("de-DE", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const hours = (h) => `${num(h, 1)} h`;

  // ---- the timetable -------------------------------------------------------------------------------------
  const D_TYPE = (D, isoDay) => (isWorkday(isoDay) ? "weekday" : "weekend");
  /**
   * Every train of line R2 on isoDay: { no, dir: "S" (to Göttingen) | "N" (to Hannover), day, at: { station: minute },
   * from, to }. Minutes count from midnight of the day the train starts; a train after midnight runs past 1440.
   */
  function trains(D, isoDay) {
    const out = [];
    const run = D.line.run; // minutes from Hannover Hbf, southbound
    const total = run[run.length - 1];
    const plan = D.service[D_TYPE(D, isoDay)];
    for (const dir of ["S", "N"]) {
      const p = plan[dir];
      for (let k = 0, t = min(p.first); t <= min(p.last); k++, t += p.every) {
        const at = {};
        D.line.stations.forEach((s, i) => { at[s] = t + (dir === "S" ? run[i] : total - run[i]); });
        out.push({ no: p.no + 2 * k, dir, day: isoDay, at, from: dir === "S" ? D.line.stations[0] : D.line.stations.at(-1), to: dir === "S" ? D.line.stations.at(-1) : D.line.stations[0] });
      }
    }
    return out.sort((a, b) => a.at[a.from] - b.at[b.from] || a.no - b.no);
  }
  /** Minutes since the start of the closure's first day, so one axis holds the whole closure. */
  const abs = (D, isoDay, m) => daysBetween(D.closure.fromDay, isoDay) * 1440 + m;
  /** When a train is in the closed section: [enter, leave] in absolute minutes. */
  function inSection(D, t) {
    const [a, b] = [t.at[D.closure.north], t.at[D.closure.south]];
    return [abs(D, t.day, Math.min(a, b)), abs(D, t.day, Math.max(a, b))];
  }
  const closedFrom = (D) => min(D.closure.from);
  const closedTo = (D) => daysBetween(D.closure.fromDay, D.closure.toDay) * 1440 + min(D.closure.to);
  /** The trains the closure touches, over every day it lasts. */
  function affected(D) {
    const out = [];
    for (let d = D.closure.fromDay; d <= D.closure.toDay; d = addDays(d, 1)) {
      for (const t of trains(D, d)) {
        const [enter, leave] = inSection(D, t);
        if (leave > closedFrom(D) && enter < closedTo(D)) out.push(t);
      }
    }
    return out;
  }
  /** The train as the closure changes it: the part north of it, the bus, the part south of it. */
  function split(D, t) {
    const c = D.closure;
    const late = D.bus.late;
    if (t.dir === "S") {
      return {
        north: { from: t.from, to: c.north, dep: t.at[t.from], arr: t.at[c.north] },
        bus: { from: c.north, to: c.south, dep: t.at[c.north], arr: t.at[c.north] + D.bus.minutes },
        south: { from: c.south, to: t.to, dep: t.at[c.south] + late, arr: t.at[t.to] + late }
      };
    }
    return {
      south: { from: t.from, to: c.south, dep: t.at[t.from], arr: t.at[c.south] },
      bus: { from: c.south, to: c.north, dep: t.at[c.south], arr: t.at[c.south] + D.bus.minutes },
      north: { from: c.north, to: t.to, dep: t.at[c.north] + late, arr: t.at[t.to] + late }
    };
  }

  // ---- the Fplo: written, then read ------------------------------------------------------------------
  const ARROW = " > ";
  /** One block of the Fplo for a train, as InfraGO writes it (also used by tools/build-data.mjs). */
  function fploBlock(D, t, { kreiensenAb = null } = {}) {
    const s = split(D, t);
    const c = D.closure;
    const head = `Zug ${t.no} | ${fploDay(t.day)} | ${t.from}${ARROW}${t.to}`;
    const what = t.dir === "S" ? `Teilausfall ${c.north}${ARROW}${c.south}, Ersatzverkehr mit Bussen` : `Teilausfall ${c.south}${ARROW}${c.north}, Ersatzverkehr mit Bussen`;
    const times = t.dir === "S"
      ? `${c.north} an ${hhmm(s.north.arr)} | ${c.south} ab ${hhmm(kreiensenAb ?? s.south.dep)} | ${t.to} an ${hhmm(s.south.arr)}`
      : `${c.south} an ${hhmm(s.south.arr)} | ${c.north} ab ${hhmm(s.north.dep)} | ${t.to} an ${hhmm(s.north.arr)}`;
    return [head, what, times].join("\n");
  }
  /** Reads the Fplo's text into one row a train: what the assistant does with the document. */
  function readFplo(text) {
    const rows = [];
    const blocks = text.split(/\n\s*\n/);
    for (const b of blocks) {
      const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
      const head = /^Zug (\d+) \| (\w\w) (\d\d)\.(\d\d)\.(\d{4}) \| (.+?) > (.+)$/.exec(lines[0] || "");
      if (!head) continue;
      const [, no, , dd, mm, yyyy, from, to] = head;
      const what = /^Teilausfall (.+?) > (.+?), (.+)$/.exec(lines[1] || "");
      const times = {};
      for (const part of (lines[2] || "").split("|")) {
        const m = /^\s*(.+?) (an|ab) (\d\d:\d\d)\s*$/.exec(part);
        if (m) times[`${m[1]} ${m[2]}`] = min(m[3]);
      }
      rows.push({ no: Number(no), day: `${yyyy}-${mm}-${dd}`, from, to, dir: from === to ? "?" : null, measure: what ? { kind: "Teilausfall", from: what[1], to: what[2], replace: what[3] } : null, times, text: b.trim() });
    }
    return rows;
  }

  // ---- the checks -----------------------------------------------------------------------------------------
  const CHECKS = [
    { id: "days", name: "Jeder Zug fährt an diesem Tag" },
    { id: "complete", name: "Jeder betroffene Zug steht in der Fplo" },
    { id: "times", name: "Die Zeiten passen zum Bus" },
    { id: "section", name: "Jeder Ausfall liegt in der Sperrung" },
    { id: "replace", name: "Jeder Ausfall hat Ersatzverkehr" }
  ];
  /**
   * Checks the rows against the timetable. Returns { checks: [{ id, name, found }], findings: [{ check, no, day,
   * dir, what, ask }] }: a train that doesn't run that day, an affected train the Fplo leaves out, a departure
   * after the bus before the bus can be there, a partial cancellation outside the closed section, no replacement.
   */
  function check(D, rows) {
    const findings = [];
    const byKey = new Map();
    for (let d = D.closure.fromDay; d <= D.closure.toDay; d = addDays(d, 1)) for (const t of trains(D, d)) byKey.set(`${t.day}/${t.no}`, t);
    const touched = affected(D);
    const listed = new Set(rows.map((r) => `${r.day}/${r.no}`));
    const c = D.closure;
    for (const r of rows) {
      const t = byKey.get(`${r.day}/${r.no}`);
      if (!t) {
        const week = [...Array(7).keys()].map((k) => addDays(r.day, k - weekday(r.day)));
        const runs = week.filter((d) => trains(D, d).some((x) => x.no === r.no)).map(weekday);
        const when = runs.join() === "1,2,3,4,5" ? "nur montags bis freitags" : runs.length ? `nur ${runs.map((w) => `${WEEKDAYS[w].toLowerCase()}s`).join(", ")}` : "an keinem Tag";
        findings.push({ check: "days", no: r.no, day: r.day, dir: null, what: `Zug ${r.no} fährt ${when}, nicht ${WEEKDAYS[weekday(r.day)].toLowerCase()}s.`, ask: `Zug ${r.no} am ${dayWords(r.day, { name: false })}: Er fährt an diesem Tag nicht. Ist ein anderer Zug gemeint?` });
        continue;
      }
      if (!r.measure || r.measure.from !== (t.dir === "S" ? c.north : c.south) || r.measure.to !== (t.dir === "S" ? c.south : c.north)) findings.push({ check: "section", no: r.no, day: r.day, dir: t.dir, what: `Zug ${r.no}: Der Ausfall liegt nicht in der Sperrung.`, ask: `Zug ${r.no}: Welcher Abschnitt fällt aus?` });
      if (r.measure && !/Bus/.test(r.measure.replace)) findings.push({ check: "replace", no: r.no, day: r.day, dir: t.dir, what: `Zug ${r.no}: kein Ersatzverkehr genannt.`, ask: `Zug ${r.no}: Welcher Ersatz fährt?` });
      // the bus needs its time: a train after the bus leaves no earlier than the bus arrives
      const busFrom = t.dir === "S" ? c.north : c.south, busTo = t.dir === "S" ? c.south : c.north;
      const arr = r.times[`${busFrom} an`], dep = r.times[`${busTo} ab`];
      if (arr !== undefined && dep !== undefined) {
        let gap = dep - arr;
        if (gap < -720) gap += 1440;
        if (gap < D.bus.minutes) findings.push({ check: "times", no: r.no, day: r.day, dir: t.dir, what: `Zug ${r.no}: ${busTo} ab ${hhmm(dep)}, aber der Bus ist erst ${hhmm(arr + D.bus.minutes)} dort.`, ask: `Zug ${r.no} am ${dayWords(r.day, { name: false })}: Abfahrt ${busTo} ${hhmm(dep)} liegt vor der Ankunft des Busses (${hhmm(arr + D.bus.minutes)}). Welche Zeit gilt?`, gap });
      }
    }
    for (const t of touched) {
      if (!listed.has(`${t.day}/${t.no}`)) findings.push({ check: "complete", no: t.no, day: t.day, dir: t.dir, what: `Zug ${t.no} ab ${t.from} ${hhmm(t.at[t.from])} ist von der Sperrung betroffen, fehlt aber in der Fplo.`, ask: `Zug ${t.no} am ${dayWords(t.day, { name: false })}, ab ${t.from} ${hhmm(t.at[t.from])}: Er ist von der Sperrung betroffen, steht aber nicht in der Fplo. Bitte ergänzen Sie ihn.` });
    }
    const order = CHECKS.map((x) => x.id);
    findings.sort((a, b) => order.indexOf(a.check) - order.indexOf(b.check) || a.day.localeCompare(b.day) || a.no - b.no);
    return { checks: CHECKS.map((x) => ({ ...x, found: findings.filter((f) => f.check === x.id).length })), findings };
  }

  // ---- vehicles -----------------------------------------------------------------------------------------
  /** The trips a day has once the closure splits each train: north of it, and south of it. */
  function legs(D, isoDay) {
    const out = [];
    for (const t of trains(D, isoDay)) {
      const [enter, leave] = inSection(D, t);
      const cut = leave > closedFrom(D) && enter < closedTo(D);
      if (!cut) { out.push({ no: t.no, dir: t.dir, side: "through", from: t.from, to: t.to, dep: t.at[t.from], arr: t.at[t.to] }); continue; }
      const s = split(D, t);
      for (const side of ["north", "south"]) out.push({ no: t.no, dir: t.dir, side, ...s[side] });
    }
    return out.sort((a, b) => a.dep - b.dep || a.no - b.no);
  }
  /**
   * Runs the trips with the vehicles at hand, earliest first: a trip takes a vehicle that stands where it starts,
   * free for the turn time. starts: { station: count }. Returns { plan: [{ vehicle, trips }], missing: [trip] }.
   */
  function cover(trips, starts, turn) {
    const fleet = [];
    let n = 0;
    for (const [station, count] of Object.entries(starts)) for (let k = 0; k < count; k++) fleet.push({ vehicle: ++n, at: station, free: -Infinity, trips: [] });
    const missing = [];
    for (const trip of [...trips].sort((a, b) => a.dep - b.dep || a.no - b.no)) {
      const ready = fleet.filter((v) => v.at === trip.from && v.free + turn <= trip.dep).sort((a, b) => a.free - b.free || a.vehicle - b.vehicle);
      if (!ready.length) { missing.push(trip); continue; }
      const v = ready[0];
      v.trips.push(trip);
      v.at = trip.to;
      v.free = trip.arr;
    }
    return { plan: fleet.map((v) => ({ vehicle: v.vehicle, trips: v.trips })), missing };
  }
  /** The weekend's trips south of the closure and the vehicles there, with or without the repair. */
  function rotation(D, isoDay, { transfer = false } = {}) {
    const all = legs(D, isoDay);
    const south = all.filter((l) => l.side === "south");
    const north = all.filter((l) => l.side === "north");
    const starts = { ...D.vehicles.south };
    if (transfer) starts[D.repair.to] = (starts[D.repair.to] || 0) + D.repair.count;
    return { south, north, southRun: cover(south, starts, D.vehicles.turn), northRun: cover(north, D.vehicles.north, D.vehicles.turn) };
  }
  /** Trips without a vehicle over the weekend (Saturday and Sunday). */
  function missingTrips(D, opts) {
    return D.weekend.flatMap((d) => { const r = rotation(D, d, opts); return [...r.southRun.missing, ...r.northRun.missing].map((x) => ({ ...x, day: d })); });
  }
  const weekendTrips = (D) => D.weekend.reduce((n, d) => n + legs(D, d).length, 0);

  // ---- the planner's hours, and what they mean for the dates ------------------------------------------
  /**
   * The planner's work on this Fplo, task by task, by hand and with the assistant. opts.fix: "ask" (InfraGO
   * answers the AI's query) or "self" (the planner corrects the errors). Returns [{ id, name, hand, ai }] in hours.
   */
  function tasks(D, { trainsN, errorsN, fix = "ask" } = {}) {
    const a = D.effort;
    const m = (x) => x / 60;
    return [
      { id: "read", name: "Fplo lesen und übertragen", hand: m(trainsN * a.readPerTrain), ai: m(trainsN * a.reviewPerTrain) },
      { id: "check", name: "Mit dem Fahrplan abgleichen", hand: m(trainsN * a.checkPerTrain), ai: m(a.reviewCheck) },
      { id: "errors", name: "Fehler klären", hand: m(errorsN * a.perError), ai: fix === "self" ? m(errorsN * a.perError) : m(a.reviewQuery) },
      { id: "rotation", name: "Fahrzeuge und Dienste umplanen", hand: m(a.rotation), ai: m(a.reviewRotation) },
      { id: "info", name: "Fahrgastinfo schreiben", hand: m(a.infoBase + trainsN * a.infoPerTrain), ai: m(a.reviewInfo) }
    ];
  }
  const sum = (list, key) => list.reduce((s, x) => s + x[key], 0);
  /** When the work ends and the information goes out: by hand or with the assistant. */
  function schedule(D, totalHours, { waitForAnswer = false } = {}) {
    const done = finishDay(D.fplo.received, totalHours, D.effort.hoursPerDay);
    const ready = waitForAnswer ? addWorkdays(D.fplo.received, D.effort.answerDays) : done;
    const publish = addWorkdays(ready > done ? ready : done, 1);
    return { done, publish, lead: daysBetween(publish, D.closure.fromDay), crewOk: done <= D.crew.deadline };
  }

  const api = {
    min, hhmm, dayWords, fploDay, addDays, daysBetween, addWorkdays, finishDay, isWorkday, weekday, num, hours,
    trains, affected, split, inSection, fploBlock, readFplo, check, CHECKS, legs, cover, rotation, missingTrips, weekendTrips,
    tasks, sum, schedule, WEEKDAYS
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window !== "undefined" ? window : globalThis);
