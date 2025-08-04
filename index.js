const { dates } = require("./mydates.js");
// const { dates } = require("./mydates.example.js");

// Continuous-residence window: 5 years from the date you first established residence
// Update with new dates if needed.
const startDate = new Date("2020-11-30"); // day on wich you arrived to the UK
const applicationDate = new Date("2025-11-30"); // planned date you’ll submit

const absences = dates;

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const SIX_MONTHS_IN_DAYS = 180;
const THIRTY_MONTHS_IN_DAYS = 900; // 30 * 30 = 30 months of 30 days

/**
 * Count *whole* days abroad (departure counts, return doesn’t).
 * Uses UTC throughout and **Math.floor** to avoid DST rounding errors.
 */
function daysBetween(dateOut, dateBack) {
  const tOut = Date.UTC(
    dateOut.getUTCFullYear(),
    dateOut.getUTCMonth(),
    dateOut.getUTCDate()
  );
  const tBack = Date.UTC(
    dateBack.getUTCFullYear(),
    dateBack.getUTCMonth(),
    dateBack.getUTCDate()
  );
  return Math.max(0, Math.floor((tBack - tOut) / MS_PER_DAY));
}

function analyseAbsences(windowStart, windowEnd, trips) {
  /* ---- preprocess trips (clamp to 5-year window) ---- */
  const processed = trips.map((t) => {
    const s = new Date(Math.max(t.start, windowStart));
    const e = new Date(Math.min(t.end, windowEnd));
    const dur = daysBetween(s, e);

    console.log(
      `(${s.toISOString().slice(0, 10)} → ${e.toISOString().slice(0, 10)}) ${dur
        .toString()
        .padStart(3)} days - ` + `${t.description.padEnd(35)}  `
    );

    return { ...t, start: s, end: e, duration: dur };
  });

  /* ---- 30-month (total) test ---- */
  const totalAbsent = processed.reduce((sum, t) => sum + t.duration, 0);
  const passes30MonthRule = totalAbsent <= THIRTY_MONTHS_IN_DAYS;
  const daysLeft30Month = Math.max(0, THIRTY_MONTHS_IN_DAYS - totalAbsent);

  /* ---- 6-month rolling test ---- */
  let maxInAny12 = 0;
  let criticalPeriod = null;

  for (
    let cursor = new Date(windowStart);
    cursor <= windowEnd;
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  ) {
    const periodEnd = new Date(cursor);
    periodEnd.setUTCFullYear(periodEnd.getUTCFullYear() + 1); // 12-month window

    const absenceInThis12 = processed.reduce((sum, t) => {
      const overlapStart = new Date(Math.max(t.start, cursor));
      const overlapEnd = new Date(Math.min(t.end, periodEnd));
      return overlapStart < overlapEnd
        ? sum + daysBetween(overlapStart, overlapEnd)
        : sum;
    }, 0);

    if (absenceInThis12 > maxInAny12) {
      maxInAny12 = absenceInThis12;
      criticalPeriod = { start: new Date(cursor), end: periodEnd };
    }
  }
  const passesSixMonthRule = maxInAny12 <= SIX_MONTHS_IN_DAYS;
  const daysLeftSixMonthRule = Math.max(0, SIX_MONTHS_IN_DAYS - maxInAny12);

  const top5Absences = processed
    .slice()
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 5);
  const averageAbsencePerYr = totalAbsent / 5;

  return {
    eligible: passes30MonthRule || passesSixMonthRule,
    passes30MonthRule,
    passesSixMonthRule,
    totalAbsent,
    daysLeft30Month,
    maxInAny12,
    daysLeftSixMonthRule,
    criticalPeriod,
    top5Absences,
    averageAbsencePerYr,
    numberOfAbsencePeriods: processed.length,
  };
}

console.log(
  "══════════════════════════════════════════════════════════════════════"
);
console.log(
  `Checking absences for application on ${applicationDate.toDateString()}\n`
);

const result = analyseAbsences(startDate, applicationDate, absences);

console.log(
  "\n──────────────────────────────────────────────────────────────────────"
);
console.log(
  `Settled-status eligibility       : ${
    result.eligible ? "✅ ELIGIBLE" : "❌ NOT ELIGIBLE"
  }`
);
console.log(
  "──────────────────────────────────────────────────────────────────────"
);
console.log(
  `Passes 30-month rule             : ${result.passes30MonthRule ? "✅" : "❌"}`
);
console.log(
  `Passes 6-month-per-year rule     : ${
    result.passesSixMonthRule ? "✅" : "❌"
  }`
);
console.log(
  "──────────────────────────────────────────────────────────────────────\n"
);
console.log(
  `Total absence over 5 years       : ${result.totalAbsent} days  (limit ${THIRTY_MONTHS_IN_DAYS})`
);
console.log(`Days left before 30-month breach : ${result.daysLeft30Month}`);
console.log(
  `Worst 12-month period            : ${result.maxInAny12} days  ` +
    `(${result.criticalPeriod.start.toISOString().slice(0, 10)} → ` +
    `${result.criticalPeriod.end.toISOString().slice(0, 10)})`
);
console.log(
  `Days left before 6-month breach  : ${result.daysLeftSixMonthRule}`
);
console.log(
  `Average absence per year         : ${result.averageAbsencePerYr.toFixed(
    1
  )} days`
);
console.log(
  `Number of absence periods        : ${result.numberOfAbsencePeriods}\n`
);
console.log("Top-5 longest absences:");
result.top5Absences.forEach((t, i) =>
  console.log(
    `${i + 1}. ${t.description.padEnd(30)} ${t.duration
      .toString()
      .padStart(3)} days`
  )
);
console.log(
  "══════════════════════════════════════════════════════════════════════"
);
