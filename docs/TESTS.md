# FitStreak · Acceptance tests

## Mandatory feature acceptance matrix · 36 marks

Run every row on laptop and phone. Record actual result and evidence for each device. Score each feature 6 for full operation on both, 4 for one small issue, 2 for partial functionality or a missing key part, 0 for missing or broken.

| ID | Implementation | Passing evidence |
|---|---|---|
| F1 Add | Require real local date, selected activity, positive finite minutes and integer energy 1–5. Trim fields. Reject blank, zero, negative, impossible or future dates and missing ratings. Future-date rejection is a product choice. | Save cycling, 30 min, energy 4. Reject 29 Feb 2025, 31 April, empty activity, 0, −1, nonnumeric minutes and energy 0 or 6. Preserve form on error. |
| F2 History | Persist records and goal locally. Sort activity date descending, then creation order descending. | Refresh and reopen the same normal browser profile. Verify every field, target and order. Verify a fresh private session works from empty. |
| F3 Edit/delete | Identify by stable ID. Recalculate all views on successful save or delete. | Move a record across the seven-day boundary, change type and minutes, remove the last entry on one day, then delete all. Check chart, days, total, bar and both alerts each time. |
| F4 Filter | Allow activity plus start/end dates independently or together. Include both endpoints. Reject reversed ranges. | Match a one-day interval with two activities, narrow to cycling, test no results and reset. History filters never change dashboard totals. |
| F5 Goal/dashboard | Persist a positive weekly goal. Display total minutes, chart by type, distinct active dates, target and accessible progress bar. | Change 300 to 150 with 180 minutes logged. Show 120% and 30 extra minutes, cap bar fill at 100%. Verify chart sum equals total. |
| F6 Alerts | Derive both messages from dates, goal and records at render time. | Test 2 vs 3 days, adding today, removing today, changing goal and meeting/exceeding target. Confirm exact wording below. |

## Calculation contract and fixtures · 12 correctness marks

Use local YYYY-MM-DD calendar keys. Today D and D−6 are included. D−7 is excluded. Avoid subtracting fixed 24-hour durations across daylight saving. Refresh on local midnight, tab focus, storage changes and every mutation. Sum minutes by type from the same window and count unique dates. Preserve fractional inputs with decimal-safe addition. Never round before the goal comparison.

- **Goal alert** — remaining = max(0, goal − total). At 180/300 show “You’re 120 minutes short of this week’s goal.” Handle one minute, exact completion and surplus. With no goal prompt the user to set one and avoid division by zero.
- **Inactivity alert** — If today and the preceding two local dates have no activity, show “No activity logged for 3 days. Time to move!” A last entry on D−3 triggers it, D−2 clears it. For an empty history use the same three-date check with a first-entry action. This is the proposed interpretation for new users. Otherwise show “Active today” or days since last activity.
- **Energy** — Display the saved rating in history. Never weight active minutes by energy. A later pattern view can compare average ratings with sample counts without making health claims.

### Repeatable demonstration using fictional records

Fix today at 19 December 2026 for automated tests. Generate equivalent relative dates for a live rehearsal. Start with Arjun’s example of 300 minutes and 30 minutes cycling, energy 4 today. Verify 30 minutes, 1 active day, 10% and 270 remaining. Test the separate fixture below on a clean profile.

| Date | Activity | Minutes | Energy |
|---|---|---:|---:|
| 12 Dec | Sports | 90 | 3 |
| 13 Dec | Walking | 45 | 3 |
| 15 Dec | Cycling | 60 | 4 |
| 15 Dec | Walking | 15 | 2 |
| 16 Dec | Sports | 60 | 5 |

Expect 180 minutes, walking 60, cycling 60, sports 60, three active days, 60% and both required alerts. Add 30 cycling today for 210, four days, 70% and 90 remaining. Edit that session to 120 for exactly 300. Delete it to restore both alerts. Advance to 20 Dec with the original five records and expect 135 minutes and two days. Also test leap day, month and year rollover.

## Storage failure tests

- Seed corrupted JSON and a newer schema version. Preserve the original bytes and explain recovery.
- Deny storage access and simulate a full quota during add, edit and delete. Keep the previous snapshot and pending change. Retry exactly once.
- Add from two tabs, then edit an entry deleted elsewhere. Retain both additions and block the stale edit. Reopen and compare totals.

## Evidence log

Production build checked in Chromium with Python Playwright. Each pass covers the scripted user journey in [browser.py](../tests/browser.py). Phone sizes are emulated. Physical-device and Safari checks remain pending.

| Viewport | F1 | F2 | F3 | F4 | F5 | F6 |
|---|---|---|---|---|---|---|
| 1280 × 900 | Pass | Pass | Pass | Pass | Pass | Pass |
| 375 × 812 | Pass | Pass | Pass | Pass | Pass | Pass |
| 320 × 812 | Pass | Pass | Pass | Pass | Pass | Pass |

Six data tests and three local coach tests passed. Browser checks include XP, milestones and the local explanation. Separate checks covered switching to dark mode, pausing the movement timer and applying its duration, and opening About.
