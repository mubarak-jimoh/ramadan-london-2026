import test from "node:test";
import assert from "node:assert/strict";
import { buildIcsCalendar, dailyAyahForDate, formatCountdown, getNextFastMoment, getNextPrayer, localDateKey, ramadanDates, ramadanDayForDate, safePercentage, readingPercentage, PRAYER_METHODS, PRAYER_SOURCES, validRamadanDays } from "../logic.js";
import { EAST_LONDON_TIMETABLE, EAST_LONDON_SOURCE, eastLondonEntry } from "../data/east-london-2027.js";

test("Ramadan 2027 calendar is provisional and rolls into March", () => {
  const dates = ramadanDates();
  assert.equal(dates.length, 30);
  assert.equal(dates[0], "2027-02-08");
  assert.equal(dates[20], "2027-02-28");
  assert.equal(dates[21], "2027-03-01");
  assert.equal(dates[29], "2027-03-09");
});

test("London date keys use Europe/London", () => {
  const utc = new Date("2027-03-28T00:30:00Z");
  assert.equal(localDateKey(utc), "2027-03-28");
  assert.equal(ramadanDayForDate(new Date("2027-02-08T12:00:00Z")), 1);
  assert.equal(ramadanDayForDate(new Date("2027-03-09T12:00:00Z")), 30);
  assert.equal(ramadanDayForDate(new Date("2027-03-10T12:00:00Z")), null);
});

test("countdowns are zero padded and never negative", () => {
  assert.equal(formatCountdown(3_661_002), "01:01:01");
  assert.equal(formatCountdown(-10), "00:00:00");
});

test("next prayer and fasting moment respect ISO offsets", () => {
  const now = new Date("2027-02-08T05:00:00Z");
  const timings = { Fajr: "2027-02-08T05:50:00+00:00", Dhuhr: "2027-02-08T12:15:00+00:00", Asr: "2027-02-08T14:30:00+00:00", Maghrib: "2027-02-08T17:06:00+00:00", Isha: "2027-02-08T18:40:00+00:00", Imsak: "2027-02-08T05:40:00+00:00" };
  assert.equal(getNextPrayer(now, timings).name, "Fajr");
  assert.equal(getNextFastMoment(now, timings).name, "Suhoor ends");
  assert.equal(getNextFastMoment(new Date("2027-02-08T17:10:00Z"), timings).name, "Suhoor ends");
});

test("daily ayah coordinates are official API coordinates, not authored text", () => {
  assert.deepEqual(dailyAyahForDate(new Date("2027-02-08T12:00:00Z")), { surah: 2, ayah: 183 });
  assert.deepEqual(dailyAyahForDate(new Date("2027-02-09T12:00:00Z")), { surah: 2, ayah: 184 });
});

test("tracker percentage is bounded by its total", () => {
  assert.equal(safePercentage(3, 6), 50);
  assert.equal(safePercentage(6, 6), 100);
  assert.equal(safePercentage(1, 0), 0);
  assert.equal(safePercentage(8, 6), 100);
  assert.equal(readingPercentage(312, 6236), 5);
});

test("supported prayer methods are explicit and selectable", () => {
  assert.deepEqual(PRAYER_METHODS.map((method) => method.id), [3, 15]);
  assert.equal(PRAYER_METHODS[0].name, "Muslim World League");
});

test("calendar length supports both provisional 29 and 30 day views", () => {
  assert.equal(ramadanDates("2027-02-08", validRamadanDays(29)).length, 29);
  assert.equal(ramadanDates("2027-02-08", validRamadanDays(29)).at(-1), "2027-03-08");
  assert.equal(ramadanDates("2027-02-08", validRamadanDays(30)).at(-1), "2027-03-09");
  assert.equal(validRamadanDays(28), 30);
});

test("official mosque source is a clearly attributed 29-day snapshot", () => {
  assert.equal(PRAYER_SOURCES.at(-1).id, EAST_LONDON_SOURCE.id);
  assert.equal(EAST_LONDON_TIMETABLE.length, 29);
  assert.equal(eastLondonEntry("2027-02-08").timings.Maghrib, "2027-02-08T17:05:00+00:00");
  assert.equal(eastLondonEntry("2027-03-09"), null);
});

test("London daylight saving transition remains a London-local date", () => {
  assert.equal(localDateKey(new Date("2027-03-28T00:30:00Z")), "2027-03-28");
  assert.equal(localDateKey(new Date("2027-03-28T23:30:00Z")), "2027-03-29");
});

test("next prayer rolls to tomorrow after the final prayer", () => {
  const now = new Date("2027-02-08T20:00:00Z");
  const timings = { Fajr: "2027-02-08T05:50:00+00:00", Dhuhr: "2027-02-08T12:15:00+00:00", Asr: "2027-02-08T14:30:00+00:00", Maghrib: "2027-02-08T17:06:00+00:00", Isha: "2027-02-08T18:40:00+00:00" };
  const next = getNextPrayer(now, timings);
  assert.equal(next.name, "Fajr");
  assert.equal(next.nextDay, true);
  assert.equal(next.at.toISOString(), "2027-02-09T05:50:00.000Z");
});

test("calendar export uses London timezone and never invents missing official times", () => {
  const ics = buildIcsCalendar([{ date: "2027-02-08", timings: { Imsak: "2027-02-08T05:47:00+00:00", Fajr: "2027-02-08T05:47:00+00:00", Maghrib: "2027-02-08T17:05:00+00:00", Isha: "2027-02-08T18:37:00+00:00" } }], { include: { suhoor: true, iftar: true, prayers: true }, now: new Date("2027-01-01T00:00:00Z") });
  assert.match(ics, /TZID:Europe\/London/);
  assert.match(ics, /SUMMARY:Suhoor ends/);
  assert.match(ics, /SUMMARY:Iftar \/ Maghrib/);
  assert.match(ics, /SUMMARY:Fajr/);
  assert.doesNotMatch(ics, /SUMMARY:Dhuhr|SUMMARY:Asr/);
});
