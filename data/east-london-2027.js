// Snapshot of the official East London Mosque / London Unified timetable
// published at https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained
// Only prayer beginnings are used here. Jama'ah times are mosque-specific and
// are intentionally not copied into the app.
export const EAST_LONDON_SOURCE = {
  id: "east-london-unified-2027",
  name: "East London Mosque · London Unified",
  url: "https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained",
  note: "Official published timetable · London Unified beginnings · 29-day snapshot",
  regionNote: "East London Mosque says the London Unified suhur and iftar times can be used across London; follow your nearest mosque for local jama'ah times.",
};

const rows = [
  ["2027-02-08", "05:47", "17:05", "18:37"], ["2027-02-09", "05:46", "17:07", "18:38"],
  ["2027-02-10", "05:44", "17:09", "18:40"], ["2027-02-11", "05:42", "17:10", "18:41"],
  ["2027-02-12", "05:40", "17:12", "18:43"], ["2027-02-13", "05:38", "17:14", "18:44"],
  ["2027-02-14", "05:36", "17:16", "18:46"], ["2027-02-15", "05:35", "17:18", "18:48"],
  ["2027-02-16", "05:33", "17:20", "18:50"], ["2027-02-17", "05:31", "17:21", "18:50"],
  ["2027-02-18", "05:29", "17:23", "18:52"], ["2027-02-19", "05:27", "17:25", "18:54"],
  ["2027-02-20", "05:25", "17:27", "18:56"], ["2027-02-21", "05:23", "17:29", "18:57"],
  ["2027-02-22", "05:21", "17:30", "18:58"], ["2027-02-23", "05:19", "17:32", "19:00"],
  ["2027-02-24", "05:16", "17:34", "19:02"], ["2027-02-25", "05:14", "17:36", "19:03"],
  ["2027-02-26", "05:12", "17:38", "19:05"], ["2027-02-27", "05:10", "17:39", "19:06"],
  ["2027-02-28", "05:08", "17:41", "19:08"], ["2027-03-01", "05:06", "17:43", "19:09"],
  ["2027-03-02", "05:04", "17:45", "19:11"], ["2027-03-03", "05:02", "17:46", "19:11"],
  ["2027-03-04", "04:59", "17:48", "19:13"], ["2027-03-05", "04:57", "17:50", "19:14"],
  ["2027-03-06", "04:55", "17:52", "19:16"], ["2027-03-07", "04:53", "17:53", "19:16"],
  ["2027-03-08", "04:50", "17:55", "19:18"],
];

export const EAST_LONDON_TIMETABLE = rows.map(([date, fajr, maghrib, isha]) => ({
  date,
  timings: {
    Fajr: `${date}T${fajr}:00+00:00`,
    Imsak: `${date}T${fajr}:00+00:00`,
    Maghrib: `${date}T${maghrib}:00+00:00`,
    Isha: `${date}T${isha}:00+00:00`,
  },
}));

export function eastLondonEntry(date) {
  return EAST_LONDON_TIMETABLE.find((entry) => entry.date === date) || null;
}
