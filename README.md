# FitStreak

**Not your regular fitness tracker** · [Open FitStreak](https://fitstreak-aadyant.vercel.app/)

**IAIB 2026 · Fitness and Activity Tracker**

FitStreak helps students see how much they move between school, tuition and screen time. Record a walk, ride or game, rate your energy afterwards and watch each minute fill a lap toward your weekly goal. The tracker and Dash, its coaching companion, run in your browser without an account.

## How I built FitStreak

I used **OpenAI Codex** as my only AI coding assistant for the entire FitStreak app, from the first working version through the dashboard, Dash, the shop, mobile layouts and tests. My selected configuration was **6.3 Astra Medium**.

— Aadyant Bansal

The [tools and credits](#tools-and-credits) section lists the libraries, planning tools, design references and video tools separately.

## Try it with fictional data

1. Set a goal of **300 minutes**. Log 45 minutes of walking six days ago, 60 minutes of cycling and 15 minutes of walking four days ago, then 60 minutes of sports three days ago. Use energy 4/5 throughout.
2. Look for **180 minutes**, **3 active days**, **60%** progress and 60 minutes per activity. Both alerts should appear. There are 120 minutes left and no activity in the last three days.
3. Log 30 minutes of cycling today. The reminder disappears and progress reaches **70%**. Refresh, open History and filter to Cycling and today’s date.
4. Edit today’s ride to 120 minutes to reach **100%**. Delete that ride to restore both alerts. A session exactly seven days ago stays in History but falls outside the dashboard window.

## Screenshots

![Desktop dashboard with a fictional week](docs/1366.webp)

<img src="docs/390.webp" alt="Phone view of FitStreak with fictional activities" width="290">

[Acceptance checks](docs/TESTS.md)

## Run locally

Use Node.js 24 and npm. No account, API key or server database is needed.

```sh
npm ci
npm run dev
```

Run `npm test` for the data tests. Run `npm run build` to type-check and create the static site in `dist/`. Serve it at the domain root over HTTPS. Use `npm run preview` to check the production build locally.

For automated browser checks, install Python Playwright in a virtual environment and run `python -m playwright install chromium`. With the dev server running on port 5173, run `python tests/browser.py`. Override URL and CHROMIUM for another origin or browser binary.

## Getting started

Select **Set goal**, enter weekly minutes, then **Log activity**. Pick an activity and energy rating. Enter minutes directly or select **Start timer**, **Pause**, then **Use time** to fill minutes before saving. The timer stops when the dialog closes. Select a day or activity in the dashboard to filter history. Use Preferences for motion and theme choices.

## A week in one glance

With a goal of 300 minutes, logging 30 minutes of cycling at energy 4/5 fills 10% of the lap. Logging a second session today moves the lap again while the active-day count stays at one.

| Feature | What a student can do |
|---|---|
| F1 · Log | Enter date, activity, positive minutes and energy after activity from 1 to 5. |
| F2 · History | Reopen the browser and see newest entries first. |
| F3 · Correct | Edit or delete any session and see the dashboard update immediately. |
| F4 · Find | Combine activity and date filters. |
| F5 · Goals | Set a target and compare minutes, activity mix, active days and progress over today and the preceding six days. |
| F6 · Alerts | See how many minutes remain and get a reminder after three inactive dates. |

The app opens without login. Entries stay in the current browser profile on that site. Clearing site data removes them. Use fictional records only.

## Coach

Open Coach for a seven-day review, an energy-based suggestion and milestones at 1, 3, 5 and 7 active days. Dash offers two daily quests. Log movement for 10 XP per distinct active date and choose tomorrow’s plan for 5 XP, including rest. Each consecutive date after the first adds 5 XP, rising to 15 XP on every seventh day. Gaps leave previous bonuses intact. The plan and celebration history stay in this browser. Every 50 XP advances a level. Edits and deletions recalculate progress.

The browser compares the latest session with its three nearest neighbors by activity and duration. The coach uses simple rules for limited history, low energy and rest. These are descriptive comparisons of self-reported ratings, not medical advice. No model downloads, API keys or server calls are required for analysis.

### Dash Shop

Open Coach → Dash Shop to preview skins and accessories. Swipe the preview or use the arrows, then choose Unlock & equip to spend XP. Purchases stay on this device. Lifetime XP and levels stay independent of the shop balance. The original outfit remains free.

The [mobile shop plan](docs/SHOP.md) covers Rust, rustup, rustfmt, WebAssembly and the React interface. Run `python tests/shop.py` against a preview with URL and CHROMIUM set as in the browser tests.

## Project documents

- [Build plan and data decisions](PLAN.md)
- [Mobile design and motion](docs/DESIGN.md)
- [Acceptance tests and example week](docs/TESTS.md)
- [Release checklist, scoring and video](docs/SUBMISSION.md)

## Tools and credits

The shop uses Rust compiled to WebAssembly with rustup and rustfmt for development. The About page uses key artwork from [Aadyant’s portfolio](https://aadyant-portfolio.vercel.app/about). Demo preparation used Codex, Python, Playwright, Chromium, Pillow, NumPy, Open Sans, FFmpeg and FFprobe. I recorded the presentation on my Mac. The edit used local transcription with faster-whisper (Whisper tiny.en and CTranslate2) to locate retakes. The demo uses fictional records, an original synthesised soundtrack and custom sound effects.

Planning used OpenAI ChatGPT and Codex with subagents, GitHub and its connector, Git, GitHub CLI, Bash, curl, Python and JavaScript. Design and workflow references include [DevForge](https://github.com/Affan0786isOP/DevForge) (AutoForge, CreativeForge, UIForge, AnimForge and QualityForge), [ComponentForge](https://github.com/Affan0786isOP/ComponentForge), [Ponytail](https://github.com/DietrichGebert/ponytail) and [Matt Pocock’s TDD guidance](https://github.com/mattpocock/skills). Built with React, TypeScript, Vite, Lucide React, Fontsource Variable (Manrope and DM Sans), CSS and an original inline SVG. Development and verification used Node.js, npm, React type packages, Prettier, Node test runner, Python Playwright, Chromium and Pillow. See [package-lock.json](package-lock.json) for exact dependency versions. Design review also used [Agentic Awesome Skills](https://github.com/sickn33/agentic-awesome-skills) and the site is hosted on Vercel. No app builder was used.

## Storage and date rules

The streak counts consecutive active dates ending today or yesterday. The dashboard covers local dates, including today and the prior six days. The app uses localStorage and Web Locks where available. In browsers without Web Locks avoid editing in simultaneous tabs. There is no cloud backup.

By [Aadyant Bansal](https://aadyant-portfolio.vercel.app) · [GitHub](https://github.com/Ady5545)
