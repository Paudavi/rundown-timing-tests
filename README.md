# Rundown timing rules: tests

A small TypeScript module that implements the rundown timing rules SPEC-1 to SPEC-4, a `POST /timing` endpoint that uses it, and the tests for both. I kept the code minimal and put the effort into the tests.

## Run the tests

You need Node 18 or newer and npm.

```bash
npm install
npm test
```

`npm test` runs 24 tests (21 unit, 3 API) with Vitest and writes a JUnit report to `report/junit.xml`. The report from my own run is committed in `report/`.

Optional:

- `npm run typecheck` checks the types with `tsc`.
- `npm start` serves the API on http://localhost:3000.

## What the tests cover

| Rule | What the tests check |
| --- | --- |
| SPEC-1 total | Floated items are left out of the total, and a rundown with every item floated totals 00:00 |
| SPEC-2 over/under | Exactly on time, 1 second over (red), 1 second under (green), and back under after floating an item |
| SPEC-3 back-time | Back-times count back from the hard out, and floated items get no back-time and do not move the others |
| SPEC-4 durations | `01:30`, `1:30`, `00:00` and `59:59` are accepted. `90`, `60:00`, `1:5`, `1:60`, `01:30:00`, `-1:30`, text and empty input are rejected |
| `POST /timing` | A full rundown returns the total, over/under and back-times. An invalid duration returns 400 with the value that failed |

I picked the timing rules because three of the eight symptoms in the brief are timing bugs (1, 2 and 4), and a wrong total or over/under is what the producer acts on during a live show. The unit tests check each rule at its exact boundaries. The API tests check that the rules work together and that bad input gets a clear error.

I did not automate the UI, real time sync or the teleprompter and automation outputs, because they need the real app. My test plan covers them.

## Assumptions

- Minutes can have one or two digits, so `1:30` is read as `01:30` (symptom 2 shows the app accepting it).
- A rundown that ends exactly on the hard out is `exact`, with a `neutral` color. SPEC-2 only defines over and under.
- Floated items have no back-time.
- The show starts and ends on the same day.
- On an invalid duration the API returns an error. It cannot keep the previous value, as SPEC-4 asks of the UI, because it stores no rundown.

## Network and flaky tests

The tests do not use the network or shared data. Each test builds its own rundown in memory, so the tests run in any order and do not depend on an external site being up.

## With more time

- Property based tests: generate random rundowns and check that the over/under always equals the available time minus the total.
- Store rundowns, so an invalid duration can keep the previous value as SPEC-4 describes.
- Playwright tests against a small UI for the colors and the inline error.