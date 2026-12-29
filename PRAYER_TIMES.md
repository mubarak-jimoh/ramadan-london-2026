# London prayer-time policy

Ramadan London uses the documented AlAdhan prayer-times API with `city=London`, `country=United Kingdom`, `timezonestring=Europe/London`, `iso8601=true` and a user-selectable calculation method:

- Muslim World League, method 3 (default; 18° Fajr and 17° Isha).
- Moonsighting Committee Worldwide, method 15.
- East London Mosque / London Unified: an optional official 29-day Ramadan 2027 snapshot (8 February–8 March) from the mosque's published timetable. It supplies prayer beginnings for the published Ramadan rows; it does not supply universal jamā'ah times.

These are calculation outputs, not mosque jama'ah times. The application labels Ramadan 2027 dates as provisional and asks users to follow their local moon-sighting authority and mosque.

East London Mosque says its London Unified suhur and iftar times can be used across the London region, while its jamā'ah times are specific to East London Mosque and other mosques set their own. The app therefore labels the source clearly, does not present jamā'ah times, and keeps the local-mosque guidance visible.

The official published snapshot currently covers 29 Ramadan days. The app still offers a separate provisional 30-day calendar view using the selected calculated method, because Ramadan may be 29 or 30 days and the final date depends on moon sighting. The snapshot is rechecked by `npm run content:validate` before release using the official page's date/time anchors; if the page changes, the release gate fails until the snapshot is reviewed.

Sources:

- [AlAdhan Prayer Times API](https://aladhan.com/prayer-times-api)
- [AlAdhan calculation methods](https://aladhan.com/calculation-methods)
- [East London Mosque: prayer times and calendar explained](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained)
