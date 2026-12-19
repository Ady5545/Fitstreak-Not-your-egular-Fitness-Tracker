# FitStreak · Build plan

**Design update** — The [instrument console](docs/DESIGN.md) supersedes the early running-track concept and scrolling layout below. The data rules remain unchanged.

Start with one working journey. Enter a cycling session, reload the page and see the same minutes on the lap. Test that journey before adding filters, corrections and alerts.

## 1 · Design and scope

Three ideas informed the design. **One More Lap** turns seven days of movement into a track. **Training Studio** offers a focused timer but takes time away from logging. **A Year in Motion** makes patterns visible but leaves new users looking at an empty year. Build the lap and a seven-day strip first. Keep the other ideas for later.

The numbers inside the track show “180 of 300 min”. A separate labelled horizontal progress bar reads “60%”. Seven date buttons show activity by day. A ranked horizontal bar chart compares minutes by activity, with names and numbers visible without hovering. The active-day count reads “4 of 7 days”. Keep missing minutes and the log button visible near the top. Tap a day or activity to open filtered history. Display a clear “Last 7 days · 13–19 Dec” caption calculated from the local date.

| View | Interaction |
|---|---|
| Today / | Start empty with a goal suggestion of 300, explicit Set goal and Log activity actions. Allow logging before setting a goal. Show both alert areas, progress, chart, active days and recent entries. |
| Log / edit | Same labelled form in a mobile sheet or desktop dialog. Date defaults to today. Activity presets include walking, cycling, sports, running and other. Provide five numbered radio buttons for energy after activity, from low to high. Save once, return focus and announce the change. |
| History | Newest first with all four values, edit and delete on every row. Confirm removal. Combine activity and inclusive dates. Clear filters in one tap. Differentiate empty history from zero matches. |
| Settings | Change weekly goal at any time. System/light/dark and reduced motion. Explain local storage, shared devices, clearing data and private browsing. |
| About | Link [Aadyant’s portfolio](https://aadyant-portfolio.vercel.app/about) and [GitHub](https://github.com/Ady5545). Discuss interactive web and 3D work. Keep creator attribution separate from sample records. Omit private details and check competition disclosure rules. |

At 320–390px stack progress, alerts, chart and recent sessions. Keep the save action above the keyboard and account for safe areas. At 768px pair chart and track. At 1100px add recent history beside them. Test landscape, 200% zoom, keyboard navigation, visible focus, screen reader labels, 44px tap targets and WCAG AA contrast.

## 2 · Browser implementation and safety

Choose React, TypeScript and Vite with native forms, SVG, CSS and a semantic progress element. A single browser store and pure calculations cover this workload. No Rust, database server, accounts, external analytics or API credentials are needed. Keep the bundle small and defer optional animation code.

- Store a versioned JSON snapshot in localStorage under fitstreak:v1. Save goal, preferences and entries with id, date, activity, minutes, energyAfter and creation sequence. Derive summaries on demand. Use the same validator for edits and new entries.
- On startup validate the schema. Never overwrite unreadable data silently. If saving fails, keep the draft visible and explain that persistence failed. Listen for other-tab updates and prevent stale edits from silently overwriting a changed record. Test blocked storage and quota exhaustion.
- Local storage is device and origin specific. Anyone sharing the browser profile can access it. Incognito data may disappear when the session closes. Use only fictional examples. Render text safely, restrict scripts and network destinations, use HTTPS and avoid logging records.
- Separate date helpers, record validation, storage adapter, weekly calculations, alerts and UI. Unit-test the calculations with a fixed clock. Run browser tests on the production build. Verify refresh, reopen, keyboard and touch. Check 320px and 390px screens plus laptop. Record any devices tested only in emulation.
- Apply motion after correctness. Omit controls for deferred features. Aim for LCP ≤2.5s and CLS ≤0.1 in mobile lab checks. Profile the progress update before adding dependencies.

## 3 · Implementation order

| Step | Deliverable | Exit test |
|---|---|---|
| 1 | Set up React, TypeScript and Vite. Build one session form, storage adapter and history list. | A valid entry survives reopening. Invalid input never changes storage. |
| 2 | Add edit, delete, combined filters and weekly goal. | Correct one of two same-day records without losing the other. |
| 3 | Share one weekly calculation across the track, chart, days, progress bar and alerts. | Pass the [fixture and six feature checks](docs/TESTS.md) on laptop and phone. |
| 4 | Apply [portfolio motion and themes](docs/DESIGN.md), About and accessibility refinements. | Complete the same journey at 320px, by keyboard and with reduced motion. |
| 5 | Consider badges, milestones or a timer only after F1–F6 pass. | Remove any optional feature that compromises reliability or time for release. |
| 6 | Complete the [submission checklist](docs/SUBMISSION.md). | Three working links, screenshots, tool inventory and signed-out verification. |

Write a failing behavior test for each step, implement the smallest working change and rerun earlier tests. Keep the README aligned with shipped features.
