export const TIME_ZONE = "Europe/London";
export const RAMADAN_START = "2027-02-08";
export const RAMADAN_EXPECTED_END = "2027-03-10";
export const RAMADAN_DAYS = 30;
export const PRAYER_NAMES = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
export const TOTAL_QURAN_AYAHS = 6236;
export const PRAYER_METHODS = [
  { id: 3, name: "Muslim World League", shortName: "MWL", note: "18° Fajr · 17° Isha" },
  { id: 15, name: "Moonsighting Committee Worldwide", shortName: "Moonsighting", note: "AlAdhan method 15" },
];
export const PRAYER_SOURCES = [
  { id: "calculated-3", type: "calculated", method: 3, name: "Muslim World League", note: "18° Fajr · 17° Isha" },
  { id: "calculated-15", type: "calculated", method: 15, name: "Moonsighting Committee Worldwide", note: "AlAdhan method 15" },
  { id: "east-london-unified-2027", type: "official", method: null, name: "East London Mosque · London Unified", note: "Official published timetable · Ramadan 2027" },
];
export const MOSQUE_TIMETABLES = [
  {
    id: "east-london-unified-2027",
    mosque: "East London Mosque",
    name: "East London Mosque · London Unified",
    sourceUrl: "https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained",
    status: "verified",
    coverage: "2027-02-08/2027-03-08",
    note: "Official published Ramadan 2027 snapshot; only the published prayer beginnings are included.",
  },
];
export const DAILY_AYAHS = Array.from({ length: RAMADAN_DAYS }, (_, index) => ({
  surah: 2,
  ayah: 183 + index,
}));

export function localDateKey(date = new Date(), timeZone = TIME_ZONE) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function dateFromKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

export function ramadanDates(startKey = RAMADAN_START, days = RAMADAN_DAYS) {
  const start = dateFromKey(startKey);
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
}

export function validRamadanDays(value) {
  return Number(value) === 29 ? 29 : 30;
}

export function parsePrayerDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) return parsed;
  const match = String(value).match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const now = new Date();
  const fallback = new Date(now);
  fallback.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return fallback;
}

export function getNextPrayer(now, timings) {
  const upcoming = PRAYER_NAMES.map((name) => ({ name, at: parsePrayerDate(timings?.[name]) }))
    .filter(({ at }) => at && at.getTime() > now.getTime())
    .sort((a, b) => a.at - b.at);
  if (upcoming.length) return upcoming[0];
  const fajr = parsePrayerDate(timings?.Fajr);
  if (!fajr) return null;
  fajr.setDate(fajr.getDate() + 1);
  return { name: "Fajr", at: fajr, nextDay: true };
}

export function getNextFastMoment(now, timings) {
  const events = [
    { name: "Suhoor ends", at: parsePrayerDate(timings?.Imsak || timings?.Fajr) },
    { name: "Iftar", at: parsePrayerDate(timings?.Maghrib) },
  ].filter(({ at }) => at && at.getTime() > now.getTime()).sort((a, b) => a.at - b.at);
  if (events.length) return events[0];
  const nextFajr = parsePrayerDate(timings?.Fajr);
  if (!nextFajr) return null;
  nextFajr.setDate(nextFajr.getDate() + 1);
  return { name: "Suhoor ends", at: nextFajr, nextDay: true };
}

export function formatCountdown(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

export function ramadanDayForDate(date = new Date(), timeZone = TIME_ZONE) {
  const current = dateFromKey(localDateKey(date, timeZone));
  const start = dateFromKey(RAMADAN_START);
  const difference = Math.round((current - start) / 86400000);
  return difference >= 0 && difference < RAMADAN_DAYS ? difference + 1 : null;
}

export function dailyAyahForDate(date = new Date(), timeZone = TIME_ZONE) {
  const day = ramadanDayForDate(date, timeZone) || 1;
  return DAILY_AYAHS[day - 1];
}

export function safePercentage(completed, total) {
  if (!total) return 0;
  return Math.min(100, Math.max(0, Math.round((completed / total) * 100)));
}

export function readingPercentage(readCount, total = TOTAL_QURAN_AYAHS) {
  return safePercentage(readCount, total);
}

function icsEscape(value = "") {
  return String(value).replace(/[\\;,\n]/g, (character) => ({ "\\": "\\\\", ";": "\\;", ",": "\\,", "\n": "\\n" }[character]));
}

function icsLocalDateTime(value, timeZone = TIME_ZONE) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${values.year}${values.month}${values.day}T${values.hour}${values.minute}${values.second}`;
}

export function buildIcsCalendar(entries = [], { title = "Ramadan London 2027", include = {}, timeZone = TIME_ZONE, now = new Date() } = {}) {
  const selected = { suhoor: true, iftar: true, prayers: true, ...include };
  const prayerLabels = { Fajr: "Fajr", Dhuhr: "Dhuhr", Asr: "Asr", Maghrib: "Maghrib", Isha: "Isha" };
  const events = [];
  entries.forEach((entry, index) => {
    const dateKey = typeof entry.date === "string" ? entry.date : entry.date?.gregorian?.date?.split("-").reverse().join("-");
    if (!dateKey || !entry.timings) return;
    const add = (key, summary, description) => {
      const stamp = icsLocalDateTime(entry.timings[key], timeZone);
      if (!stamp) return;
      events.push({ uid: `ramadan-london-${dateKey}-${key.toLowerCase()}@ramadanlondon.netlify.app`, stamp, summary, description, dateKey });
    };
    if (selected.suhoor) add("Imsak", "Suhoor ends", "Ramadan London · Suhoor ends · provisional Ramadan date");
    if (selected.iftar) add("Maghrib", "Iftar / Maghrib", "Ramadan London · Iftar / Maghrib · provisional Ramadan date");
    if (selected.prayers) Object.entries(prayerLabels).forEach(([key, label]) => { if (key !== "Maghrib") add(key, label, `Ramadan London · ${label} prayer · provisional Ramadan date`); });
  });
  const stamp = icsLocalDateTime(now, "UTC")?.replace(/T/, "T") || "19700101T000000";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ramadan London//Ramadan 2027//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Ramadan London 2027", `X-WR-TIMEZONE:${timeZone}`, "BEGIN:VTIMEZONE", `TZID:${timeZone}`, "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0000", "TZOFFSETTO:+0100", "TZNAME:BST", "DTSTART:20270328T010000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT", "BEGIN:STANDARD", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0000", "TZNAME:GMT", "DTSTART:20271031T020000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD", "END:VTIMEZONE"];
  events.forEach((event) => lines.push("BEGIN:VEVENT", `UID:${event.uid}`, `DTSTAMP:${stamp}Z`, `DTSTART;TZID=${timeZone}:${event.stamp}`, `SUMMARY:${icsEscape(event.summary)}`, `DESCRIPTION:${icsEscape(event.description)}`, `URL:https://ramadanlondon.netlify.app/`, "END:VEVENT"));
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}
