// The engine is right: each figure the page shows, recounted here by a second, plainer method.
//   - the data is what tools/build-data.mjs writes;
//   - the timetable: trains a day, counted from the service pattern; the closure's trains, found minute by minute;
//   - the Fplo read back: one row per block, the same as the blocks counted in the text;
//   - the checks: exactly the three planted errors; a clean Fplo gives none; a train dropped on purpose is caught;
//   - the trips without a vehicle: the most trips one vehicle (or two) can run, by exhaustive search;
//   - the planner's hours from the effort table, and the dates by a plain calendar walk.
// Prints ENGINE OK. Usage: node tests/engine.mjs
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import vm from "node:vm";
import { APP_ROOT } from "./lib/harness.mjs";

const E = createRequire(import.meta.url)(path.join(APP_ROOT, "js", "engine.js"));
const box = { window: {} };
vm.createContext(box);
vm.runInContext(readFileSync(path.join(APP_ROOT, "data", "case.js"), "utf8"), box);
const D = box.window.FPLO_DATA;
const fails = [];
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(`${what}: ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); };

// ---- the data is current
try { execFileSync(process.execPath, [path.join(APP_ROOT, "tools", "build-data.mjs"), "--check"], { encoding: "utf8" }); } catch (e) { fails.push(`data/case.js: ${e.stdout || e.message}`); }

// ---- calendar, by a plain walk over Date
const wd = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();
eq("15 January 2027 is a Friday", wd("2027-01-15"), 5);
eq("6 January 2027 is a Wednesday", wd("2027-01-06"), 3);
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
eq("InfraGO's deadline, three weeks before the closure", plus(D.closure.fromDay, -21), "2026-12-25");
eq("days the Fplo came before the closure", (Date.parse(D.closure.fromDay) - Date.parse(D.fplo.received)) / 864e5, 9);
eq("days the Fplo came late", (Date.parse(D.fplo.received) - Date.parse("2026-12-25")) / 864e5, 12);

// ---- timetable
const perDay = (type) => ["S", "N"].map((d) => { const p = D.service[type][d]; return (E.min(p.last) - E.min(p.first)) / p.every + 1; });
eq("trains on a working day", E.trains(D, "2027-01-15").length, perDay("weekday").reduce((a, b) => a + b));
eq("trains on a Saturday", E.trains(D, "2027-01-16").length, perDay("weekend").reduce((a, b) => a + b));
eq("weekday trains, 19 each way", perDay("weekday"), [19, 19]);
eq("weekend trains, 9 each way", perDay("weekend"), [9, 9]);

// the closure's trains, minute by minute: a train counts when any minute it spends between Alfeld and Kreiensen is closed
const closedAt = (iso, m) => {
  const t = Date.parse(`${iso}T00:00:00Z`) + m * 60000;
  return t >= Date.parse(`${D.closure.fromDay}T${D.closure.from}:00Z`) && t < Date.parse(`${D.closure.toDay}T${D.closure.to}:00Z`);
};
const hit = [];
for (const iso of ["2027-01-15", "2027-01-16", "2027-01-17", "2027-01-18"]) for (const t of E.trains(D, iso)) {
  const a = t.at[D.closure.north], b = t.at[D.closure.south];
  let touched = false;
  for (let m = Math.min(a, b); m <= Math.max(a, b) && !touched; m++) touched = closedAt(iso, m);
  if (touched) hit.push(`${iso}/${t.no}`);
}
const aff = E.affected(D).map((t) => `${t.day}/${t.no}`);
eq("trains the closure touches, minute by minute", aff, hit);
eq("trains the closure touches", aff.length, 40);
eq("of which Friday, Saturday, Sunday, Monday", ["15", "16", "17", "18"].map((d) => aff.filter((k) => k.startsWith(`2027-01-${d}`)).length), [4, 18, 18, 0]);

// ---- the Fplo read back
const blocks = (D.fplo.text.match(/^Zug \d+ \|/gm) || []).length;
const rows = E.readFplo(D.fplo.text);
eq("rows read, one per block of the Fplo", rows.length, blocks);
eq("rows read", rows.length, 40);
if (rows.some((r) => !r.measure || Object.keys(r.times).length !== 3)) fails.push("a row lost its measure or one of its three times");

// ---- the checks find the planted errors, and only those
const c = E.check(D, rows);
const found = c.findings.map((f) => `${f.check}:${f.no}:${f.day}`).sort();
const planted = [`times:${D.planted.time.no}:${D.planted.time.day}`, `complete:${D.planted.gap.no}:${D.planted.gap.day}`, `days:${D.planted.day.no}:${D.planted.day.day}`].sort();
eq("findings are the three planted errors", found, planted);
// control: a clean Fplo, written from the timetable, passes every check
const clean = `${D.fplo.text.split("\n\n")[0]}\n\n${E.affected(D).map((t) => E.fploBlock(D, t)).join("\n\n")}`;
eq("a clean Fplo has no finding", E.check(D, E.readFplo(clean)).findings.length, 0);
// control: one more train dropped is caught
const dropped = E.readFplo(clean).filter((r) => !(r.no === 24753 && r.day === "2027-01-17"));
eq("a dropped train is caught", E.check(D, dropped).findings.map((f) => `${f.check}:${f.no}`), ["complete:24753"]);
// control: a bus time cut short is caught, at the edge too
const short = E.readFplo(clean.replace(/(Zug 24751 \| So[^\n]*\n[^\n]*\n[^|]*\| Kreiensen ab )07:28/, "$107:22"));
eq("a departure 1 min before the bus arrives is caught", E.check(D, short).findings.map((f) => f.check), ["times"]);

// ---- trips without a vehicle: exhaustive search for the most trips k vehicles can run
function best(trips, starts, turn) {
  const legs = [...trips].sort((a, b) => a.dep - b.dep || a.no - b.no);
  const memo = new Map();
  const go = (i, fleet) => {
    if (i === legs.length) return 0;
    const key = `${i}|${fleet.map((v) => `${v.at}@${v.free}`).sort().join(",")}`;
    if (memo.has(key)) return memo.get(key);
    let top = go(i + 1, fleet); // leave this trip without a vehicle
    const l = legs[i];
    fleet.forEach((v, k) => {
      if (v.at === l.from && v.free + turn <= l.dep) top = Math.max(top, 1 + go(i + 1, fleet.map((x, j) => (j === k ? { at: l.to, free: l.arr } : x))));
    });
    memo.set(key, top);
    return top;
  };
  return go(0, Object.entries(starts).flatMap(([at, n]) => Array.from({ length: n }, () => ({ at, free: -1e9 }))));
}
let missing = 0, missingFixed = 0, weekendTrips = 0;
for (const iso of D.weekend) {
  const all = E.legs(D, iso);
  weekendTrips += all.length;
  const south = all.filter((l) => l.side === "south"), north = all.filter((l) => l.side === "north");
  eq(`${iso}: every train is split in two`, [south.length, north.length], [18, 18]);
  missing += south.length - best(south, D.vehicles.south, D.vehicles.turn) + north.length - best(north, D.vehicles.north, D.vehicles.turn);
  missingFixed += south.length - best(south, { [D.repair.to]: D.vehicles.south[D.repair.to] + D.repair.count }, D.vehicles.turn);
}
eq("trips without a vehicle at the weekend, exhaustive", E.missingTrips(D).length, missing);
eq("trips without a vehicle", missing, 16);
eq("trips without a vehicle after the transfer, exhaustive", E.missingTrips(D, { transfer: true }).length, missingFixed);
eq("after the transfer", missingFixed, 0);
eq("trips at the weekend", E.weekendTrips(D), weekendTrips);
eq("trips at the weekend", weekendTrips, 72);
// the transfer runs before the closure starts: it passes Kreiensen before 22:30
const transferAtKreiensen = E.min(D.repair.dep) + D.line.run[D.line.stations.indexOf(D.closure.south)];
if (!(transferAtKreiensen < E.min(D.closure.from))) fails.push(`the transfer passes Kreiensen at ${E.hhmm(transferAtKreiensen)}, inside the closure`);

// ---- hours, from the effort table
const a = D.effort;
const handMin = 40 * a.readPerTrain + 40 * a.checkPerTrain + 3 * a.perError + a.rotation + a.infoBase + 40 * a.infoPerTrain;
const aiMin = 40 * a.reviewPerTrain + a.reviewCheck + a.reviewQuery + a.reviewRotation + a.reviewInfo;
const tasks = E.tasks(D, { trainsN: 40, errorsN: 3 });
eq("hours by hand", Math.round(E.sum(tasks, "hand") * 600) / 10, Math.round(handMin * 10) / 10);
eq("hours by hand, shown", E.num(E.sum(tasks, "hand"), 1), "19,9");
eq("hours with the assistant, shown", E.num(E.sum(tasks, "ai"), 1), "1,5");
eq("hours with the assistant before any error, shown", E.num((aiMin - a.reviewQuery) / 60, 1), "1,3");
eq("hours with the errors corrected by hand, shown", E.num(E.sum(E.tasks(D, { trainsN: 40, errorsN: 3, fix: "self" }), "ai"), 1), E.num((aiMin - a.reviewQuery + 3 * a.perError) / 60, 1));

// ---- dates: a plain calendar walk over working days
function walkDays(start, hours, perDay) {
  let left = hours, d = start;
  for (;;) { if (wd(d) >= 1 && wd(d) <= 5) { left -= perDay; if (left <= 1e-9) return d; } d = plus(d, 1); }
}
const nextWorkday = (d) => { let x = plus(d, 1); while (wd(x) === 0 || wd(x) === 6) x = plus(x, 1); return x; };
const handDone = walkDays(D.fplo.received, handMin / 60, a.hoursPerDay);
eq("by hand: done", E.schedule(D, handMin / 60).done, handDone);
eq("by hand: done on Monday 11 January", handDone, "2027-01-11");
eq("by hand: lead time", E.schedule(D, handMin / 60).lead, (Date.parse(D.closure.fromDay) - Date.parse(nextWorkday(handDone))) / 864e5);
eq("by hand: misses the duty roster", E.schedule(D, handMin / 60).crewOk, false);
eq("assistant: lead time", E.schedule(D, aiMin / 60).lead, (Date.parse(D.closure.fromDay) - Date.parse(nextWorkday(D.fplo.received))) / 864e5);
eq("assistant: lead time 8 days", E.schedule(D, aiMin / 60).lead, 8);
const answer = nextWorkday(nextWorkday(D.fplo.received));
eq("assistant, waiting for the answer: lead time", E.schedule(D, aiMin / 60, { waitForAnswer: true }).lead, (Date.parse(D.closure.fromDay) - Date.parse(nextWorkday(answer))) / 864e5);

for (const f of fails) console.log(`FAIL  ${f}`);
if (fails.length) process.exit(1);
console.log("40 trains, 3 errors, 16 trips without a vehicle, 19,9 h by hand and 1,5 h with the assistant: all recounted.");
console.log("ENGINE OK");
