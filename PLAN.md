# StudySprint build plan

Status: active implementation plan, updated 14 December 2026. The core browser app and first design pass exist. The official Screening Round Guidelines and Rules of Participation take precedence over this plan.

## Current implementation checkpoint — 14 December 2026

The six mandatory planner capabilities are present in the app: local session records, edit/delete, subject and date filtering, weekly goals, derived subject summaries, and responsive reminders. The current work expands this from a single long screen into a small study workspace while preserving anonymous access and the same local data model.

Routes now planned and implemented:

- `/` — weekly overview, goal progress, subject breakdown, and smart reminders.
- `/planner` — add/edit/delete sessions and filter study history.
- `/insights` — transparent summaries derived from the student's own recent sessions, including a lowest-confidence revision suggestion and weekly rhythm chart.
- `/focus` — 15, 25, or 45 minute focus sprint; a completed sprint is added to the same study log after the student names its subject and saves it.
- `/login` — optional Firebase email/password and Google sign-in page. Guest access remains complete. Auth controls are disabled until the Firebase web config and providers are configured. Account sign-in does not imply cloud sync; the session log remains browser-local.

Visual system: an editorial “study field guide” direction with deep evergreen `#123426`, warm paper `#f5f3e9`, leaf lime `#d6ef55`, and high-contrast ink `#18382d`. Use exactly three type families: Playfair Display for display, Source Serif 4 for interface/body, and JetBrains Mono for compact labels and data. The UI/UX Pro Max targeted typography search returned this editorial triple stack. Its color search identified session green for study tools; the palette follows the supplied green/lime book emblem, with 10.57:1 lime/evergreen and 11.49:1 ink/paper contrast. Motion is limited to short page entrance, a scroll-view reveal where supported, active timer progress, and progress changes; essential content remains visible, and reduced-motion preferences are honored.

Existing work includes the Motion Primitives animated number (MIT, featured on 21st.dev) and Lucide icons. New registry dependencies are not required for the route expansion. The bespoke timer and chart use the already-installed stack. The older proposed eight-component registry install list below is a reference inventory, not an unfulfilled blocker; retain only the registry component actually adapted and avoid copying components whose dependencies and interactions add no value.

Next implementation order: finish route and auth configuration checks; review the 320px and desktop layouts; verify focus timer completion, persistence, edit/delete and alert recalculation; resolve the currently protected Vercel deployment's anonymous-access requirement; then prepare the submission video and screenshots before the **19 December 2026, 11:59 PM IST** deadline. Do not describe Google authentication as live until Firebase and Google provider settings are configured and exercised.

## 1. Outcome and scope

Build a browser based personal study planner that lets a student record study sessions, see how study time is distributed, identify subjects needing attention, and follow a weekly hours goal. The app must work on a small phone and laptop, open without an account, and retain data in the same browser after refresh or reopening.

The first release covers all six mandatory features. Focus sprints and explainable study insights extend the required planner with local-only behavior. Optional sign in is separate from planner access; do not promise cloud sync or AI coaching.

## 2. What we will build

| Area            | Student experience                                                                       | Required feature |
| --------------- | ---------------------------------------------------------------------------------------- | ---------------- |
| Session form    | Add date, subject, positive minutes, and confidence from 1 to 5; see field level errors  | F1               |
| History         | View every saved session newest first, with subject and date filters                     | F2, F4           |
| Record controls | Edit or delete any session; deletion asks for confirmation                               | F3               |
| Goal settings   | Set and edit a positive weekly hours target                                              | F5               |
| Dashboard       | See hours in the last 7 days, subject time chart, weakest subject, and goal progress bar | F5               |
| Smart alerts    | See an inactivity reminder and remaining goal hours, both recalculated from saved data   | F6               |

The main screen should make the next useful action obvious: log a session, review progress, or act on a reminder. On phones, use a single column with readable labels and controls; on larger screens, place the form, dashboard, and history in a clear grid. Charts must also expose text values so color is never the only way to read them.

## 3. Product rules and calculations

These rules make the brief testable. They can be revised if the official guidelines specify a different interpretation.

- Store each record as `{ id, date, subject, minutes, confidence, createdAt, updatedAt }`. `date` is a local calendar date in `YYYY-MM-DD`; `minutes` is an integer greater than zero; `confidence` is an integer from 1 through 5. Use a stable ID so edits and deletes affect the correct record.
- Require a nonblank subject. Normalize surrounding whitespace and compare subjects case insensitively while showing a consistent display name. Offer a short starter list such as Maths, Science, and English, plus a custom subject option.
- Reject malformed dates and dates after today. Treat local calendar days as dates, not UTC timestamps. This prevents a late evening session from moving into the wrong day.
- “This week” is a rolling seven calendar day window: today and the previous six dates, inclusive. Every dashboard total, chart, weakest subject, progress value, and remaining hours alert uses this same window. Older records remain in history.
- Weekly hours = sum of minutes in the window divided by 60. Store minutes as integers and round only for display. Goal progress is `min(100, totalMinutes / goalMinutes * 100)`; also show the actual studied and target hours when the goal is exceeded.
- The weakest subject is the one with the lowest **average** confidence among subjects with sessions in the window. Tie break by lower total minutes, then alphabetical subject name. With no sessions, show a helpful empty state instead of naming a weakest subject.
- The inactivity alert considers subjects the student has previously logged, including older records. If a subject has no session dated today or in the prior two calendar days, show a reminder such as “You haven’t studied Science for 3 days. Time to revise it!” It disappears when a new recent Science session is added. If several subjects qualify, show the most overdue first and allow the others to be seen. Never imply an unlogged subject has been neglected.
- Remaining goal minutes = `max(0, goalMinutes - studiedMinutes)` for the rolling seven day window. Display a message such as “You’re 7 hours short of this week’s target,” using a precise hours/minutes format when needed. Once the target is met, replace it with a success message. A valid goal is required before showing a remaining time claim.
- The goal is a positive number of hours, with a sensible upper bound and at most one decimal place. If unset, prompt the student to set it; do not divide by zero or show misleading progress.
- Editing or deleting a session immediately recomputes all derived values from the current saved state. Filters affect history only; the dashboard always summarizes all sessions in the rolling window, with that scope stated in the UI.

## 4. Implementation approach

**Stack:** Vite, React, TypeScript, Tailwind CSS, Firebase Auth, and the existing 21st.dev animated-number component. Use browser `localStorage` for the goal and sessions. Labeled CSS bars display subject time without a charting dependency. Keep calculation functions separate from React components so date and goal rules can be tested directly. Optional Firebase authentication does not synchronize sessions.

Suggested structure:

```text
src/
  app/               App shell and screen composition
  components/        Session form, history, filters, goal, chart, alerts
  domain/            Validation, date handling, aggregates, alert rules
  storage/           Versioned localStorage read/write and recovery
  styles/            Tailwind theme, responsive layout, design tokens
  test/              Focused unit and interaction tests
```

Use one typed application state for sessions and goal. Save after valid changes; load and validate stored data on startup. Handle malformed or unavailable storage gracefully with an understandable message, without crashing the page. Keep all calculations client side. No secret or personal data belongs in source control.

## 5. Build sequence and completion gates

1. **Foundation:** Initialize the app, responsive shell, TypeScript, linting, and test runner. Add README setup instructions and a short data model note. Gate: clean install and local run work.
2. **Records:** Build form validation, save/load, newest first history, edit/delete, subject and date filters. Gate: F1–F4 work after refresh on laptop and phone; invalid data never enters storage.
3. **Goal and dashboard:** Build weekly goal controls, rolling seven day aggregates, subject chart, weakest subject, and progress bar. Gate: values match hand calculated examples, including edits, deletes, empty data, and the seven day boundary.
4. **Alerts and polish:** Add date based inactivity and remaining hours alerts; finish responsive behavior, keyboard access, focus and error messages, and empty states. Gate: both alerts change immediately when relevant records or goal change; all six required features pass the manual matrix below.
5. **Submission:** Publish the repository and live app; capture screenshots, complete README tool disclosure, record the 2–3 minute explanation video, and verify all three links. Gate: incognito access works without login and the app remains live through 27 December 2026.

The submission deadline in the brief is **19 December 2026, 11:59 PM IST**. Reserve time before that deadline for the live link, README, screenshots, video, and incognito check. The team should confirm the official rules and exact submission form before final handoff.

## 6. Verification matrix

| Scenario                                                                            | Expected result                                                                  |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Blank subject, zero/negative minutes, confidence outside 1–5, malformed/future date | Save blocked with a clear field error                                            |
| Add several sessions on different dates                                             | History newest first; data survives refresh and reopened browser                 |
| Edit minutes, confidence, subject, or date                                          | History and every affected dashboard value/alert update immediately              |
| Delete a session                                                                    | Record disappears and derived values recalculate immediately                     |
| Filter by subject and date range                                                    | Only matching history rows appear; dashboard scope remains stated and consistent |
| Sessions today, six days ago, and seven days ago                                    | First two count in “this week”; seven days ago does not                          |
| Lowest confidence average and a tie                                                 | Weakest subject follows the documented tie rule                                  |
| Science last studied three days ago, then logged today                              | Inactivity alert appears, then disappears or changes                             |
| Goal shortfall, exact goal, and exceeded goal                                       | Remaining time and progress text are correct; progress bar caps visually at 100% |
| Empty data, corrupted browser storage, and small phone width                        | Useful empty/recovery states; no crash, clipping, or inaccessible controls       |

Run focused automated tests for validation, date boundaries, aggregation, storage recovery, and alert rules. Use a browser interaction check for the complete add/edit/delete flow and responsive phone layout. Test the deployed app in an incognito window as the final release check.

## 7. Submission artifacts

- **Public GitHub repository:** Source code, lockfile, README with description, features, setup, screenshots, and a complete list of AI tools, app builders, libraries, and other tools actually used. Check for secrets before publication.
- **Live app link:** Opens without login or password on phone and laptop; test in incognito and keep available until at least 27 December 2026.
- **Explanation video:** 2–3 minutes, with a working unlisted YouTube or anyone with the link Google Drive URL. Show the problem, the intended student, all six features, implementation approach, one solved problem, and a possible next step.

## 8. Decisions to confirm before implementation

1. Use the proposed React/Vite/TypeScript stack, unless the competition or team has a required stack.
2. Confirm whether the subject list should remain open to custom subjects. The plan assumes yes.
3. Confirm whether the official rules specify a different weakest subject or inactivity definition. The rules in section 3 are the proposed implementation contract.
4. Choose the hosting account and domain for the public app. Deployment must allow anonymous access.

After all six required features pass, optional work can be considered in this order: study streak, exam countdown, focus timer, then a data based study coach. None is part of the required release gate.

## 9. Screen and interaction specification

The experience uses a compact five-route workspace. Persistent top navigation names the four study destinations, with account access kept secondary. Each route has a direct URL and must work on refresh. The dashboard remains the default landing screen; guest access never depends on account creation.

### 9.1 Dashboard, first screen

Show a heading that identifies the rolling date range, the total studied time, goal progress in both text and a progress bar, the subject time chart, the weakest subject card, and an alerts area. When there is no data, explain how to add a first session and avoid empty chart axes or a fake weakest subject. When there is data but no goal, show studied time and invite the student to set a goal. Long subject names and values must wrap without horizontal scrolling.

### 9.2 Log and edit session

Use the same form for create and edit, with clearly different button text: “Add session” or “Save changes.” Date defaults to today when adding. Subject is selected from starter options or entered as custom text. Minutes is entered as a whole number; confidence uses a labeled 1–5 control with a short explanation of low versus high. The form retains valid entries when one field fails validation. After a successful save, show a brief confirmation and update the dashboard and history in the same render. Canceling edit restores normal add mode without changing stored data.

### 9.3 Saved history and filters

Show date, subject, minutes, confidence, and Edit/Delete actions on every record. Sort by session date descending, then creation time descending, then ID for stable ties. Offer subject and inclusive start/end date filters, a visible Clear filters action, and a count of matches. An empty filter result says “No sessions match these filters,” which is distinct from no saved sessions. Edit and delete still work on filtered rows. Deletion uses a confirmation that names the session; cancel leaves everything intact.

### 9.4 Goal settings

The goal control accepts positive hours with at most one decimal place. Show the current saved value and allow changing it without losing sessions. On save, update progress and the goal alert immediately. Use a concise explanation: “Progress uses today and the previous six days.”

## 10. Data and calculation contracts

### 10.1 Storage format

Use a single key such as `studysprint:v1` containing `{ version: 1, sessions: Session[], goalMinutes: number | null }`. Centralize reading and writing behind `loadState()` and `saveState()`. Validate every loaded field at runtime because local storage can be manually edited or become corrupt. Never render unsanitized HTML from a subject string. If the JSON is corrupt or has an unsupported version, keep the raw value recoverable until the student explicitly resets it; show a clear recovery message. If storage is blocked or full, keep the current in-memory session and show that it will not survive refresh until saving works. Do not claim persistence when a write fails.

The app starts with an empty personal log. For demonstration, offer an explicit “Load sample data” action using fictional sessions, followed by an explicit “Clear sample data” or full reset path. Sample data must never silently mix with real student entries. This supports judging without pretending the demo records are the student's own.

### 10.2 Pure domain functions

Implement the following as pure functions that accept `today` explicitly, so tests do not depend on the clock:

| Function            | Inputs                          | Output and rule                                                               |
| ------------------- | ------------------------------- | ----------------------------------------------------------------------------- |
| `validateSession`   | Form values, local today        | Field errors or a normalized session payload                                  |
| `rollingWindow`     | Local today                     | Inclusive start and end `YYYY-MM-DD` dates                                    |
| `sessionsInWindow`  | Sessions, local today           | All sessions dated within the rolling window                                  |
| `summarizeSubjects` | Window sessions                 | Minutes and average confidence per normalized subject                         |
| `weakestSubject`    | Subject summaries               | Lowest average confidence, with section 3 tie rules                           |
| `goalProgress`      | Window minutes, goal minutes    | Actual minutes, remaining minutes, uncapped percentage, capped bar percentage |
| `inactiveSubjects`  | All sessions, local today       | Previously logged subjects last studied at least 3 calendar days ago          |
| `filterHistory`     | All sessions, subject/start/end | Sorted records matching inclusive filters                                     |

Avoid parsing `YYYY-MM-DD` with UTC conversion for day comparisons. Validate calendar components and compare normalized date strings or local date ordinals. The calendar day difference must remain correct across month/year boundaries and daylight saving changes. Calculate from minutes, then format to hours and minutes so a 30 minute gap never becomes “0 hours short.”

### 10.3 Example fixture for review

With local today set to **14 December 2026**, a 10 hour goal, and these fictional sessions:

| Date   | Subject | Minutes | Confidence |
| ------ | ------- | ------: | ---------: |
| 14 Dec | Maths   |      45 |          3 |
| 12 Dec | English |      30 |          4 |
| 11 Dec | Science |      60 |          2 |
| 8 Dec  | Maths   |      90 |          2 |
| 7 Dec  | Science |     120 |          1 |

The rolling window is 8–14 December. It includes 225 minutes (3 hours 45 minutes), excludes the 7 December session, and leaves 375 minutes (6 hours 15 minutes) to the goal. Maths totals 135 minutes; English totals 30; Science totals 60. Science is the weakest subject at confidence 2. Science was last studied three calendar days ago, so the inactivity reminder appears. Adding a 14 December Science session removes that reminder and updates the total, chart, weakest subject calculation, and goal gap. This fixture is a required automated test and a useful demo scenario.

## 11. Detailed work packages

Each package is small enough to review independently. Complete the listed check before moving to the next package.

| ID  | Deliverable         | Implementation tasks                                                                                                                  | Completion evidence                                                |
| --- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| P0  | Project baseline    | Initialize Vite/React/TypeScript, Tailwind theme, selected 21st.dev components, scripts, test runner, lint/typecheck, README skeleton | Fresh install, build, lint, and typecheck pass                     |
| P1  | Domain and storage  | Define types, date helpers, validation, versioned storage, recovery messages                                                          | Unit tests for valid/invalid dates, numbers, and corrupt storage   |
| P2  | Form and history    | Add, edit, delete, newest first list, confirmation and success feedback                                                               | Browser flow passes across refresh and reopened tab                |
| P3  | Filters             | Subject and inclusive date range, clear action, matching count                                                                        | Filter scenarios and empty result state pass                       |
| P4  | Goal and aggregates | Goal editor, seven day total, subject chart, weakest subject, progress                                                                | Fixture in section 10.3 passes; all values update on edits/deletes |
| P5  | Alerts              | Inactivity and shortfall/success rules, reactive messages                                                                             | Boundary and recent Science scenarios pass                         |
| P6  | Usability           | Phone layout, keyboard flow, labels, contrast, empty/error states                                                                     | 320px and desktop checks; no clipping or keyboard trap             |
| P7  | Release package     | Public repo, live deployment, screenshots, tool list, video, final checks                                                             | Three anonymous links verified before submission                   |

Use one source of truth for sessions and goal. Derive summaries and alerts from that state; do not store duplicate dashboard totals. In each package, review the actual change for data loss and recalculation bugs using DevForge's Ponytail Senior Developer lens. Prioritize reproducible faults over speculative enhancements.

## 12. Acceptance checklist by required feature

- **F1 Add:** Required fields are labeled; blank subject, whitespace only subject, zero/negative/decimal/nonfinite minutes, confidence outside 1–5, nonexistent date such as 31 February, and future date are rejected. A valid session saves once and is immediately visible.
- **F2 History:** Every saved record is visible newest first. Reload and browser reopening retain records in the same browser profile. The UI explains that data is local to that browser and may be lost if browser storage is cleared.
- **F3 Edit/delete:** Every row has working controls. Edit prefills the complete record and preserves its ID. Delete confirmation can be canceled. Confirmed changes update history, total, chart, weakest subject, progress, and alerts immediately.
- **F4 Filter:** Student can combine a subject filter and inclusive date range. Invalid date range is explained. Clear restores all records. Filtering does not silently change dashboard scope.
- **F5 Goal/dashboard:** Student can set and change a valid goal. Total uses exactly seven inclusive local calendar dates. Chart labels and numbers match data. Weakest subject and progress follow section 3. Bar and text remain useful at zero and over 100%.
- **F6 Alerts:** At least one date based reminder and one goal message appear when applicable. Adding, editing, or deleting a relevant session or changing the goal updates them without refresh. Empty data does not produce misleading warnings.

## 13. Verification and release gates

Automated tests should cover pure domain rules and storage validation, especially the fixture above, month/year boundaries, equal confidence tie rules, zero or exceeded goal, and the 2 day versus 3 day inactivity boundary. A browser test should cover add → reload → edit → filter → delete → reload. Manual review should use a 320px phone viewport and a desktop viewport, keyboard only navigation, readable focus indicators, chart text alternatives, and no horizontal overflow. Verify the same behavior in a clean browser profile; local storage from development must not hide empty state bugs.

Before a release, run a clean dependency install, typecheck, lint, tests, and production build using the commands recorded in README. Inspect the built app through its real public URL in an incognito window on phone and desktop sizes. Check that a refresh on a nested route does not fail; a single page at `/` avoids this issue. Test fresh entry, refresh persistence, editing, deletion, and alerts on the deployed build. Capture evidence or screenshots only after the final deployed build passes.

## 14. Calendar and submission plan

These are target checkpoints in **IST**, not a promise of elapsed engineering time. Replan if the official rules or implementation findings change.

| Date   | Target state                      | Exit criterion                                                    |
| ------ | --------------------------------- | ----------------------------------------------------------------- |
| 14 Dec | Approve rules and build baseline  | Sections 3 and 8 resolved; project installs and runs              |
| 15 Dec | Complete P1–P3                    | Records persist and F1–F4 pass on phone and desktop               |
| 16 Dec | Complete P4–P5                    | Dashboard and both alerts pass the fixture and boundary tests     |
| 17 Dec | Complete P6                       | All six features pass full browser and accessibility review       |
| 18 Dec | Complete P7 draft                 | Public repo, live link, README/screenshots, and video draft exist |
| 19 Dec | Final verification and submission | All three anonymous links open; submit before 11:59 PM IST        |

The repository is currently **private**. Making it public is a required submission step and should happen only after a source and secret review. Confirm the hosting account and any deployment protection settings before generating the live link. Keep the public app available through at least **27 December 2026**. The explanation video must be no longer than three minutes watched; a 2–3 minute script should allot time to every mandatory feature.

## 15. Risks, priorities, and decision log

| Risk                                           | Consequence                                    | Mitigation                                                            |
| ---------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------- |
| Wrong rolling week interpretation              | Incorrect judging calculations                 | Use today plus six previous dates everywhere and test boundaries      |
| Date parsing shifts sessions across days       | False totals and alerts                        | Validate local calendar dates and inject `today` into calculations    |
| Local storage write fails or contains bad JSON | Lost entries or blank app                      | Validate reads, report failed saves, preserve recoverable raw data    |
| Dashboard values are separately stored         | Stale chart or alert after edits               | Derive every view from current sessions and goal                      |
| Phone layout is deferred                       | Mandatory feature loses marks on small screens | Check 320px width after each UI package                               |
| Submission assets start too late               | Working app cannot be submitted fully          | Complete public link, README, screenshots, and video by 18 Dec target |

Working decisions as of this draft: small routed browser workspace; React/Vite/TypeScript/Tailwind with local storage and an optional Firebase Authentication provider; custom subjects allowed; seven day rolling window; average confidence for weakest subject; most overdue previously logged subject for the inactivity alert. Authentication does not synchronize local sessions. These are implementation choices, not claims about additional official requirements. Any official clarification should update this plan, its test fixtures, and the README together.

## 16. Student stories and test seam

These stories describe the observable outcome the implementation must deliver:

1. As a student, I want to log the date, subject, minutes, and confidence of a session so that I can see where my study time went.
2. As a student, I want invalid entries explained beside the relevant field so that I can correct them without losing valid input.
3. As a student, I want my sessions to remain after refresh or reopening the browser so that my record is useful across days.
4. As a student, I want to correct or remove any session so that mistakes do not distort my progress.
5. As a student, I want to find sessions by subject and date range so that I can review a particular period or subject.
6. As a student, I want to set my weekly hours goal so that I can compare actual effort with my target.
7. As a student, I want to see study time by subject and my lowest confidence subject so that I can decide what to revise next.
8. As a student, I want an inactivity reminder and an accurate remaining goal message so that I can act on current information.
9. As a student using a phone, I want every required action and value to remain readable and operable on a small screen.
10. As a judge opening the live link, I want the app to work without credentials and allow a clean demonstration with fictional data.

The highest useful test seam is the complete browser workflow: enter a session, observe the saved row and dashboard, reload, edit it, filter it, delete it, and observe the recalculated dashboard and alerts. Pure calculation tests support that workflow where calendar boundaries and arithmetic need more precise checks. Tests should assert visible behavior and persisted results, not component internals or implementation details. Keep `GLOSSARY.md` as the shared vocabulary and this plan as the decision and acceptance source.

## 17. 21st.dev component plan

StudySprint uses the [Motion Primitives animated number](https://21st.dev/@ibelick/components/animated-number), adapted for the goal progress figure. Its source notes MIT licensing and the original author; the component supports reduced motion. The earlier proposed set below remains a shortlist of patterns, not a requirement to install all eight packages. For any additional registry component, inspect its current author, license, dependencies, keyboard behavior, and reduced-motion support before copying.

| Component to install                                                      | Where StudySprint uses it                                     | Planned adaptation                                                                                                 | Dependencies listed by 21st.dev                    |
| ------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| [shadcn Card](https://21st.dev/@shadcn/components/card)                   | Weekly total, weakest subject, goal settings, chart container | One consistent card shell with clear title, value, and supporting text                                             | None listed                                        |
| [shadcn Button](https://21st.dev/@shadcn/components/button)               | Add, Save changes, Edit, Delete, Clear filters, Edit goal     | Primary action distinct from secondary and destructive actions; 44px phone targets                                 | `@radix-ui/react-slot`, `class-variance-authority` |
| [shadcn Input](https://21st.dev/@shadcn/components/input)                 | Date, minutes, custom subject, goal, and date range           | Pair with visible native `<label>` and inline error; retain native date/number input behavior                      | None listed                                        |
| [shadcn Progress](https://21st.dev/@shadcn/components/progress)           | Weekly goal progress bar                                      | Clamp the visual bar to 100%; show actual and target times in adjacent text                                        | `@radix-ui/react-progress`                         |
| [haassiib Bar Chart](https://21st.dev/@haassiib/components/bar-chart)     | Study minutes by subject                                      | Use its horizontal layout and chart/table toggle; replace demo data with calculated subject totals                 | `recharts`                                         |
| [Filter Table](https://21st.dev/@shehryarali8709/components/filter-table) | Saved history and match count                                 | Replace task/status data with sessions; use subject and date range filters, newest first ordering, and row actions | None listed                                        |
| [shadcn Alert](https://21st.dev/@shadcn/components/alert)                 | Inactivity and weekly goal messages                           | Keep both messages readable in text, with clear status and no color only meaning                                   | `class-variance-authority`                         |
| [shadcn Alert Dialog](https://21st.dev/@shadcn/components/alert-dialog)   | Delete confirmation                                           | Name the session, keep Cancel as the safe focus path, and return focus to history                                  | `@radix-ui/react-alert-dialog`                     |

The selected component supplies one focused animated-number treatment. The session form and history retain native controls and existing custom styling; do not install a large component kit for basic elements. The expanded product uses small editorial data displays rather than template dashboards. Motion supports state and reading flow, and never gates content.

### 17.1 Composition and responsive behavior

The page layout should follow the student's decision order:

1. **Top:** Title, rolling week range, and one prominent “Log a session” action. On a phone this scrolls or focuses the form rather than opening a crowded overlay.
2. **Progress:** Weekly time and goal in a compact card; one progress bar with numeric text and a visible “Edit goal” control.
3. **Attention:** Weakest subject and smart alerts, using plain language. Keep the overdue subject and goal gap visually distinct without relying on color alone.
4. **Distribution:** Subject bars ordered by studied minutes, each with subject name and exact time. Use a useful zero state instead of an empty visualization.
5. **Action and review:** Session form followed by saved history and filters. On desktop, the form may sit beside history; on a phone, both remain full width in reading order.

Use the field-guide palette documented at the top of this plan, the three specified families, visible labels, inline error text, and touch-friendly actions. At 320px width, panels stack and the history remains readable. Progress, alerts, and chart values must work without relying on color or hover. Prefer reduced motion when requested. Google Fonts are remote assets, so verify fallback rendering with network access unavailable.

### 17.2 Installation and quality gate

1. Keep the existing Vite, React, TypeScript, Tailwind, and Motion setup; do not request a 21st.dev key for unneeded components.
2. Retain the adapted animated number. Before adding registry code, inspect its current author, license, dependencies, keyboard behavior, and reduced-motion support.
3. Integrate each chosen component with StudySprint data and interactions. Remove demo values and desktop-only assumptions; a registry component is a starting point, not a finished feature.
4. Verify keyboard and screen reader behavior, the 320px layout, contrast, chart/table parity, and delete dialog focus. Test the complete F1–F6 journey after integration.

If a selected component has a license or implementation issue after download, choose a specific MIT alternative from the same 21st.dev catalog and update this section with the reason. The animated number is the only current registry component; add others only for a concrete interaction need.

## 18. Build and release runbook

The scaffold, local data model, six required planner features, first multi-route design, focus timer, insights, and optional account page now exist. Continue from this repository state; do not recreate the app or change the stored session format without a migration.

1. **Finish the functional pass.** On `/planner`, add a session and confirm it appears on `/`, `/insights`, and the focus recommendation. Edit, filter, and delete it; confirm the local data and derived views stay correct after refresh. Complete a focus sprint, choose confidence, and save it.
2. **Finish the accessibility and responsive pass.** Inspect the app at 320px, 375px, tablet, and desktop widths. Check keyboard navigation, 44px touch targets where practical, visible focus, label/error association, contrast, reduced motion, and screen-reader text for every chart mark. Verify all routes on direct entry and refresh.
3. **Configure optional accounts only when Firebase is ready.** Add the six Firebase web config values as deployment environment variables; enable Email/Password and Google providers; add the deployment domain to Authorized domains. Test sign in, sign up, Google popup, return path, and sign out. Until then the UI must say auth is not configured and the guest planner must continue to work.
4. **Prepare a public release.** Build the static site, confirm Vercel's nested-route rewrite, and test anonymous access on the deployed URL. The current Vercel deployment has SSO protection, which conflicts with the competition's no-login judging requirement; do not call it public until that access boundary is resolved. Do not ship auth secrets to the browser or repository.
5. **Complete the submission package.** Update the README with actual tools, libraries, and 21st.dev attribution; capture final phone and desktop screenshots; record the 2–3 minute explanation; verify the public repository, live URL, and video link. Keep the app available through 27 December 2026 and submit by **19 December 2026, 11:59 PM IST**.

**Current verification:** `npm run build` passes TypeScript and the Vite production build. The current release still needs a real browser interaction pass, phone/desktop layout review, configured Google auth verification, and an anonymous deployed-link check.
