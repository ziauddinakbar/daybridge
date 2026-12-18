# Daybridge · Codex evidence pack

**Build with Codex · One-Month Challenge**

Codex (GPT-6) worked from the challenge brief in a fresh project directory. The session used planning, JavaScript and SVG generation, shell commands, Git, Node’s test runner, Playwright browser automation, screenshot inspection and workflow authoring. The app itself uses no model or API. The work was completed in one session. The participant reported three days remaining in the challenge window at build time.

## 1. Understand

Organizers can schedule a call on the wrong local day or miss a seasonal time change. The concrete check was whether a fourth city would turn a comfortable three-city slot into an out-of-hours meeting. This was a design hypothesis, with no interviews or private calendar data.

## 2. Plan

Commit `a579980` records the scope in [PLAN.md](PLAN.md). Use a single instant as the source of truth. Keep the date anchored to the first city. Avoid accounts and external dependencies so a downloaded file works on its own.

## 3. Build

Commit `1eaf072` introduced [time.js](time.js). It enumerates actual quarter-hour instants for a civil date and projects them through Intl.DateTimeFormat. Commit `13baa95` connected the engine to the [interactive timeline](app.js), keyboard controls, city selection and UTC calendar download.

## 4. Test

Run `node --test` from the root. All six [tests](time.test.js) passed locally on Node 24. They cover 92- and 100-slot New York days, Kathmandu midnight rollover, exact closing time, nearest shared slot, UTC calendar output and a four-city conflict.

Chromium automation loaded the standalone build on loopback at widths 320, 375, 768 and 1280. Each document fit its viewport. Adding Tokyo, advancing a day, finding the best time, advancing one quarter hour by keyboard, selecting 90 minutes and downloading produced an event from 14:15 to 15:45 UTC on the tested December date. Removing the first city caused no script error. The managed browser blocked file URLs, so double-click launch was not directly verified.

## 5. Review

Screenshot inspection showed a mobile CSS selector hid every hour label. Commit `769977f` narrowed it to direct children. A second phone screenshot confirmed labels from 00 through 21. The same commit added a regression test for a day without full overlap. This was a Codex self-review. No independent review is claimed.

## 6. Document

[README.md](README.md) includes setup, a repeatable scheduling conflict and limits. [AGENTS.md](AGENTS.md) records the privacy, time handling and verification expectations for future edits.

## 7. Ship

The v1.0.0 deliverable is Daybridge.html. Rebuild with `node build.mjs`. The packager inlines all runtime assets. Only synthetic city choices appear in the [preview](preview.png).

## 8. Automate

[GitHub Actions](.github/workflows/check.yml) runs on pushes and pull requests. It runs tests, checks JavaScript syntax, builds the standalone file and uploads it as an artifact. These commands also run locally without GitHub.

For version tags starting with v, a separate job publishes the tested artifact and this evidence file to GitHub Releases. Only that job receives write permission.

## 1.1 · Follow-up iteration

After the first release, the participant enabled GitHub Pages and requested custom hours, saved preferences, shared links and more tests. Codex (GPT-6) extended the plan, implemented the changes and checked the results in Chromium. The earlier sections describe version 1.0.

The new engine scores actual quarter hours in each shift. Prefix sums count unavailable quarters without converting repeated local clock labels back to UTC. With a Tokyo night shift of 22:00–06:00, a January 10:00 New York meeting can now fit all four example cities.

Seven additional Node tests bring the total to 13. They cover overnight hours, recommendations, partial overlap, spring and autumn clock changes, saved preferences and malformed data. The [browser check](tests/browser.py) exposed a missing share button during development. After correction it passed for the source and packaged HTML over loopback, including opening the shared snapshot in a second context, preserving an existing team, keyboard input and calendar export.

[Live project](https://ziauddinakbar.github.io/daybridge/) · [First Pages deployment](https://github.com/ziauddinakbar/daybridge/actions/runs/50270790357)
