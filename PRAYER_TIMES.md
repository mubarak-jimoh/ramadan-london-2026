# London prayer-time policy

Ramadan London uses the documented AlAdhan prayer-times API with `city=London`, `country=United Kingdom`, `timezonestring=Europe/London`, `iso8601=true` and a user-selectable calculation method:

- Muslim World League, method 3 (default; 18° Fajr and 17° Isha).
- Moonsighting Committee Worldwide, method 15.

These are calculation outputs, not mosque jama'ah times. The application labels Ramadan 2027 dates as provisional and asks users to follow their local moon-sighting authority and mosque.

East London Mosque explains that several London mosques use a London Unified Prayer Timetable, that its Fajr and Isha conventions differ from generic angle calculations, and that local congregational times are mosque-specific. The app links to that explanation so a user can compare the selected calculation with their mosque's published timetable. It does not copy or present third-party estimates as an official mosque timetable.

At the 29 December 2026 release audit, the publicly discoverable East London Mosque 2027 PDF was explicitly labelled an approximate calculation rather than an official mosque release. The final release should re-check the mosque's own timetable page after publication and keep the local-mosque guidance link visible.

Sources:

- [AlAdhan Prayer Times API](https://aladhan.com/prayer-times-api)
- [AlAdhan calculation methods](https://aladhan.com/calculation-methods)
- [East London Mosque: prayer times and calendar explained](https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained)
