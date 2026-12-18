# Finding a fair meeting time

A team spread across continents can agree on a clock reading and still miss a meeting after a daylight saving change. Someone often takes an evening call without the organizer realizing.

A useful first version should show the same instant in several cities, surface who falls outside working hours and find the nearest shared slot during the selected day. Use the first city as the date reference. Start with a one-hour call, offer shorter and longer durations and export a UTC calendar event.

1. Generate real quarter-hour instants for a local date, including short and long days.
2. Score every slot against local hours and test the boundaries.
3. Draw a shared timeline, add city search and export. Keep selections in memory.
4. Exercise the whole flow offline, document tradeoffs and automate regression checks.

Out of scope for this release are attendee data, calendar access and automatic invitations.
