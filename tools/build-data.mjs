// Builds data/case.js: the synthetic case of Fplo Lotse, and the Fplo InfraGO "sends", with three planted errors.
// Everything here is invented except the station names and their order on the line Hannover to Göttingen via
// Alfeld (Leine), which are real. The Fplo is written from the timetable by js/engine.js's fploBlock(), so it
// matches the timetable except where an error is planted on purpose:
//   1. a time:     Zug 24759 (Saturday) leaves Kreiensen before the bus from Alfeld can be there;
//   2. a gap:      Zug 24760 (Saturday) runs through the closure but is left out;
//   3. a day:      Zug 24717 runs Monday to Friday only, yet is listed for Saturday.
// Usage: node tools/build-data.mjs          writes data/case.js
//        node tools/build-data.mjs --check  fails unless data/case.js is what this script writes
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const E = createRequire(import.meta.url)(path.join(ROOT, "js", "engine.js"));

const CASE = {
  operator: "Weserbergbahn",
  line: {
    name: "R2",
    // real stations in their real order; the minutes from Hannover Hbf are invented, in round figures
    stations: ["Hannover Hbf", "Sarstedt", "Nordstemmen", "Elze (Han)", "Banteln", "Alfeld (Leine)", "Freden (Leine)", "Kreiensen", "Einbeck-Salzderhelden", "Northeim (Han)", "Nörten-Hardenberg", "Göttingen"],
    run: [0, 12, 19, 25, 30, 38, 45, 53, 59, 66, 73, 83]
  },
  // hourly on working days, every two hours at the weekend; train numbers count up by two
  service: {
    weekday: { S: { no: 24701, first: "05:10", last: "23:10", every: 60 }, N: { no: 24700, first: "04:48", last: "22:48", every: 60 } },
    weekend: { S: { no: 24751, first: "06:10", last: "22:10", every: 120 }, N: { no: 24750, first: "05:48", last: "21:48", every: 120 } }
  },
  closure: { work: "Gleiserneuerung", north: "Alfeld (Leine)", south: "Kreiensen", fromDay: "2027-01-15", from: "22:30", toDay: "2027-01-18", to: "04:30" },
  bus: { minutes: 35, late: 25 },
  weekend: ["2027-01-16", "2027-01-17"],
  // the vehicles at the start of a weekend day: one stands south of the closure, one north
  vehicles: { south: { "Göttingen": 1 }, north: { "Hannover Hbf": 1 }, turn: 10 },
  // the repair the assistant proposes: one reserve vehicle runs empty to Göttingen on Friday before the closure
  repair: { to: "Göttingen", count: 1, from: "Hannover Hbf", dep: "21:20", day: "2027-01-15" },
  fplo: {
    received: "2027-01-06", receivedAt: "08:30", pages: 12, number: "1/2027",
    // InfraGO's own deadline for a construction Fplo: three weeks before the works (z-3)
    deadlineWeeks: 3
  },
  // the planner's minutes, as assumptions; hoursPerDay is the time a planner has for this Fplo beside the rest
  effort: { readPerTrain: 12, checkPerTrain: 5, perError: 45, rotation: 180, infoBase: 120, infoPerTrain: 2, reviewPerTrain: 1, reviewCheck: 10, reviewQuery: 10, reviewRotation: 15, reviewInfo: 15, hoursPerDay: 5, answerDays: 2 },
  // the works council's notice for a change of shifts: the duty roster stands 7 days before
  crew: { noticeDays: 7, deadline: "2027-01-08" },
  passengers: { perTrain: { weekday: 140, weekend: 95 } }
};

const ERRORS = { time: { no: 24759, day: "2027-01-16", kreiensenAb: "15:13" }, gap: { no: 24760, day: "2027-01-16" }, day: { no: 24717, day: "2027-01-16" } };

function build() {
  const D = CASE;
  const blocks = [];
  for (const t of E.affected(D)) {
    if (t.no === ERRORS.gap.no && t.day === ERRORS.gap.day) continue;
    const planted = t.no === ERRORS.time.no && t.day === ERRORS.time.day ? { kreiensenAb: E.min(ERRORS.time.kreiensenAb) } : {};
    blocks.push({ t, text: E.fploBlock(D, t, planted) });
  }
  // a weekday train listed for Saturday, with the times it would have
  const wrong = E.trains(D, "2027-01-15").find((t) => t.no === ERRORS.day.no);
  const ghost = { ...wrong, day: ERRORS.day.day };
  blocks.push({ t: ghost, text: E.fploBlock(D, ghost) });
  blocks.sort((a, b) => a.t.day.localeCompare(b.t.day) || a.t.at[a.t.from] - b.t.at[b.t.from] || a.t.no - b.t.no);
  const c = D.closure;
  const head = [
    `Fahrplananordnung (Fplo) Nr. ${D.fplo.number}, Region Nord`,
    `An: ${D.operator}, Linie ${D.line.name}`,
    `Baumaßnahme: ${c.work} ${c.north} > ${c.south}`,
    `Sperrung: ${E.fploDay(c.fromDay)} ${c.from} bis ${E.fploDay(c.toDay)} ${c.to}`,
    `Ersatzverkehr: Busse ${c.north} > ${c.south}, Fahrzeit ${D.bus.minutes} min`
  ].join("\n");
  return { ...D, fplo: { ...D.fplo, text: `${head}\n\n${blocks.map((b) => b.text).join("\n\n")}\n` }, planted: ERRORS };
}

const data = build();
const out = `// Synthetic case of Fplo Lotse, written by tools/build-data.mjs. Do not edit: change the tool and run it again.
// Invented: the railway undertaking, the timetable, the closure, the Fplo and its three errors, the vehicles and
// every effort figure. Real: the station names and their order on the line Hannover Hbf to Göttingen.
window.FPLO_DATA = ${JSON.stringify(data, null, 1)};
`;
const file = path.join(ROOT, "data", "case.js");
if (process.argv.includes("--check")) {
  const now = readFileSync(file, "utf8");
  if (now !== out) { console.log("FAIL  data/case.js is not what tools/build-data.mjs writes"); process.exit(1); }
  console.log("DATA OK");
} else {
  writeFileSync(file, out);
  console.log(`data/case.js written: ${data.fplo.text.split("\n\n").length - 1} trains in the Fplo`);
}
