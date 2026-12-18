# Daybridge

A meeting planner for teams across time zones. See who would have to work late, compare alternatives and download a calendar event. Everything runs in your browser.

![Daybridge showing shared working hours in three cities](preview.png)

## Run

Download [Daybridge.html](https://github.com/ziauddinakbar/daybridge/releases/download/v1.0.0/Daybridge.html) from the v1.0.0 release and open it in a recent browser. You can also open **index.html** from the extracted source folder. Keep the source files together.

If your browser blocks local files, run `python3 -m http.server 4173 --bind 127.0.0.1` in the project directory and visit http://127.0.0.1:4173.

## Try a scheduling conflict

1. Set the date to January 12, 2027. Leave New York first. The date and scale follow that city.
2. Select one hour. At 10:00 in New York, London should read 15:00 and Paris 16:00.
3. Add Tokyo and choose **Find best time**. Three cities can fit the call. Tokyo falls outside working hours.
4. Drag any timeline or use arrow keys in 15-minute steps. **Copy times** lists local dates and offsets. **Calendar file** downloads a UTC .ics event. Open it in a calendar, edit the title and add recipients yourself.

The search considers the entire selected day, including past times. It maximizes cities available for the full meeting, then minimizes the total distance to working hours and prefers a start near your current selection. Durations use elapsed time. A daylight saving change can repeat or skip clock labels.

Working hours are fixed at 09:00–18:00 daily, including weekends. Night runs from 22:00 to 06:00. The city list uses browser time zone identifiers, so use a nearby city with matching rules if your town is missing. Reloading resets choices. No accounts, tracking, external assets or calendar permissions.

## Develop

Use Node.js 22 or newer. No dependencies to install.

- `node --test` runs the scheduling and export tests.
- `node --check app.js` checks the UI script.
- `node build.mjs` embeds the JavaScript, styles and original SVG into Daybridge.html.

See [the evidence pack](EVIDENCE.md), [scope](PLAN.md) and [agent guidance](AGENTS.md).
