# London prayer-time policy

Ramadan London uses the documented AlAdhan prayer-times API with `city=London`, `country=United Kingdom`, `timezonestring=Europe/London`, `iso8601=true` and a user-selectable calculation method:

- Muslim World League, method 3 (default; 18° Fajr and 17° Isha).
- Moonsighting Committee Worldwide, method 15.
- East London Mosque / London Unified: an optional official 29-day Ramadan 2027 snapshot (8 February–8 March) from the mosque's published timetable. It supplies prayer beginnings for the published Ramadan rows; it does not supply universal jamā'ah times.

The timetable selector is registry-backed: only a source marked `verified` in `logic.js` can appear. East London Mosque is currently the only individual mosque timetable included because it is the only 2027 dataset verified against an official public page in this release. Other London mosques can be added without changing the UI once their official 2027 timetable is published and independently checked; no unverified rows are shown as mosque data.

These are calculation outputs, not mosque jama'ah times. The application labels Ramadan 2027 dates as provisional and asks users to follow their local moon-sighting authority and mosque.

East London Mosque says its London Unified suhur and iftar times can be used across the London region, while its jamā'ah times are specific to East London Mosque and other mosques set their own. The app therefore labels the source clearly, does not present jamā'ah times, and keeps the local-mosque guidance visible.

The official published snapshot currently covers 29 Ramadan days. The app still offers a provisional 30-day view using the selected calculated method, because Ramadan may be 29 or 30 days and the final date depends on moon sighting. If the official mosque source is selected for a 30-day view, only its 29 published rows are exported; missing day-30 and missing Dhuhr/Asr times are never invented. The snapshot is rechecked by `npm run content:validate` before release using the official page's date/time anchors; if the page changes, the release gate fails until the snapshot is reviewed.

The calendar download creates a local `.ics` file with `TZID:Europe/London`, Suhoor, Iftar and every prayer supplied by the selected source. Apple Calendar, Google Calendar and Outlook can import the file; the Ramadan dates remain provisional in the event descriptions.

Sources:

- [AlAdhan Prayer Times API](https://aladhan.com/prayer-times-api)
- [AlAdhan calculation methods](https://aladhan.com/calculation-methods)
- [East London Mosque: prayer times and calendar explained](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained)
