# StudySprint build plan

Status: planning draft based on the IAIB 2026 StudySprint problem statement supplied on 14 December 2026. This repository has no application code yet. The official Screening Round Guidelines and Rules of Participation take precedence over this plan.

## 1. Outcome and scope

Build a browser based personal study planner that lets a student record study sessions, see how study time is distributed, identify subjects needing attention, and follow a weekly hours goal. The app must work on a small phone and laptop, open without an account, and retain data in the same browser after refresh or reopening.

The first release covers all six mandatory features. Bonus features wait until the required flows are implemented and tested. No backend, sign in, real personal data, or AI API is needed.

## 2. What we will build

| Area | Student experience | Required feature |
| --- | --- | --- |
| Session form | Add date, subject, positive minutes, and confidence from 1 to 5; see field level errors | F1 |
| History | View every saved session newest first, with subject and date filters | F2, F4 |
| Record controls | Edit or delete any session; deletion asks for confirmation | F3 |
| Goal settings | Set and edit a positive weekly hours target | F5 |
| Dashboard | See hours in the last 7 days, subject time chart, weakest subject, and goal progress bar | F5 |
| Smart alerts | See an inactivity reminder and remaining goal hours, both recalculated from saved data | F6 |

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

**Proposed stack:** Vite, React, TypeScript, and CSS. Use browser `localStorage` for the goal and sessions. A small custom accessible bar chart is sufficient; add a chart library only if it materially improves the result. Keep calculation functions separate from React components so the date and goal rules can be tested directly. Lock dependencies and document exact setup commands in the README.

Suggested structure:

```text
src/
  app/               App shell and screen composition
  components/        Session form, history, filters, goal, chart, alerts
  domain/            Validation, date handling, aggregates, alert rules
  storage/           Versioned localStorage read/write and recovery
  styles/            Responsive layout and design tokens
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

| Scenario | Expected result |
| --- | --- |
| Blank subject, zero/negative minutes, confidence outside 1–5, malformed/future date | Save blocked with a clear field error |
| Add several sessions on different dates | History newest first; data survives refresh and reopened browser |
| Edit minutes, confidence, subject, or date | History and every affected dashboard value/alert update immediately |
| Delete a session | Record disappears and derived values recalculate immediately |
| Filter by subject and date range | Only matching history rows appear; dashboard scope remains stated and consistent |
| Sessions today, six days ago, and seven days ago | First two count in “this week”; seven days ago does not |
| Lowest confidence average and a tie | Weakest subject follows the documented tie rule |
| Science last studied three days ago, then logged today | Inactivity alert appears, then disappears or changes |
| Goal shortfall, exact goal, and exceeded goal | Remaining time and progress text are correct; progress bar caps visually at 100% |
| Empty data, corrupted browser storage, and small phone width | Useful empty/recovery states; no crash, clipping, or inaccessible controls |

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
