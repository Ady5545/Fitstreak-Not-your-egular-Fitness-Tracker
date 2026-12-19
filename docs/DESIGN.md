# FitStreak · Interface and motion

## Portfolio reuse and visual system

Inspect every source component when the portfolio checkout is accessible. Record file, dependencies, license, theme assumptions, accessibility issues and destination in a reuse inventory. Mark each reuse, adapt or omit with a reason. The following mapping comes from the public site. Source imports still need verification.

| Portfolio detail | FitStreak adaptation |
|---|---|
| Transparent fixed header shrinking to a frosted pill | FitStreak wordmark contracts to FS. Keep sliding active tab, underline, sun/moon and GitHub link. On narrow screens collapse secondary links into a labelled menu. |
| Warm ivory #f6f3ec and near-black #0b0b0c | Keep both surfaces. Test dark forest green on ivory and lime on charcoal. Use a second color plus icons and text for pending saves. |
| Animated comparison bars | Minutes by activity over the rolling seven days, sorted by total. |
| Waveform and interactive canvas | Adapt interval feedback and draw the track with responsive SVG so it scales cleanly. |
| Project cards and creator links | Activity summaries and About cards. Preserve keyboard focus and touch equivalents for hover. |

Default to system theme, persist explicit preference and apply before first paint. Use tabular numerals for changing totals. Meet WCAG AA contrast, provide visible focus, 44px touch targets and text equivalents for every graphic.

### Motion score

| Trigger | Movement | Timing |
|---|---|---|
| First visit | Track outline draws once and stops at saved progress | 550 ms |
| Scroll past header | Header contracts, wordmark switches and background frosts | 220 ms |
| Choose navigation tab | Active marker slides beneath its new label | 180 ms |
| Change route | Shared date label anchors a short crossfade | 160 ms |
| Toggle theme | Sun rotates into moon, surfaces crossfade | 200 ms |
| Open log | Sheet rises from the button, focus moves to first field | 240 ms |
| Pick activity | Icon shows one stride, pedal turn or stretch | 250 ms |
| Press save | Button compresses, then shows pending state | 90 ms |
| Confirm save | New arc extends by the logged fraction, minutes count up | 450 ms |
| Cross weekly goal | Finish line flashes once, then a check draws | 380 ms |
| Bonus milestone | Qualifying date cells light in order, brief local confetti | 650 ms |
| Correct a log | Arc rewinds and totals settle to authoritative values | 300 ms |
| Window changes | Bars grow from prior heights, axis stays fixed | 320 ms |
| Select strip day | Day expands into session detail | 220 ms |
| Invalid entry | Inline message appears next to field, focus first error | 120 ms |
| Timer phase change | Optional waveform shifts cadence, text names phase | 300 ms |

Use CSS transforms and opacity first, SVG stroke offsets for progress and a lazy-loaded motion library only for coordinated transitions. Cancel stale animations on rapid changes. Stop offscreen work. Never delay navigation or saving for a flourish. Announce final totals once. Reduced motion replaces movement with immediate final states and disables particles, counting and auto-drawing. Replay celebrations only on newly confirmed milestones, never on refresh.

### Skill decisions and implementation references

- [CreativeForge and UIForge](https://github.com/Affan0786isOP/DevForge) — A grid of statistic cards was the obvious starting point. The lap wins because the remaining distance answers a real question. Place the minute count inside the infield and arrange the seven dates like lane numbers along the straight. Keep log entries in a simple list. In a five-second phone test, ask a first-time viewer how many minutes remain and where to log the next walk.
- [ComponentForge](https://github.com/Affan0786isOP/ComponentForge) — Evaluate the Theme Switcher React adapter and pre-paint initializer. Use its radial reveal from the tapped icon only when motion is enabled. Compare the V3 glass navbar material with the portfolio header, retaining Aadyant’s geometry and navigation behavior. Use an opaque fallback for low contrast or unsupported blur. Confirm licenses before importing source.
- AnimForge — Reserve the longest animation for the first crossing of the weekly target. On subsequent logs update the arc immediately and animate only the changed segment. Interrupt the motion cleanly when the user edits again.
- [Ponytail](https://github.com/DietrichGebert/ponytail) — Build one accessible SVG lap and one reusable session editor. Use native browser APIs before introducing libraries. Skip a separate graphics engine unless profiling shows a need.
- Route later work to AgentForge for independent UI and data checks, QualityForge for security and dependency review, DemoForge for the submission walkthrough and RustForge only if profiling justifies Rust. Evaluate other DevForge modules against concrete requirements during each phase.

## Small-phone acceptance

At 320px, seven 44px date targets need 308px before margins. Wrap them into four plus three in date order when space runs out. Stack filters and give each history card visible Edit and Delete controls. Use a decimal keypad for minutes. Keep the draft through rotation and keyboard dismissal. Verify the save button remains reachable without horizontal scrolling.
