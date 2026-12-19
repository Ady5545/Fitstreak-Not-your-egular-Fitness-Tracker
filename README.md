# FitStreak

**IAIB 2026 · Fitness and Activity Tracker**

**Not your regular fitness tracker** · [Open FitStreak](https://fitstreak-aadyant.vercel.app/)

Check your last seven days of movement at a glance. The segmented dial tracks your goal, the columns compare active days and the ring shows your activity mix. On small screens use History to edit or delete entries.

![Desktop dashboard with a fictional week](docs/1366.webp)

[Phone screenshot](docs/390.webp) · [Acceptance checks](docs/TESTS.md)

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

With a goal of 300 minutes, logging 30 minutes of cycling at energy 4/5 fills 10% of the gauge. Logging a second session today moves the gauge again while the active-day count stays at one.

| Feature | What a student can do |
|---|---|
| F1 · Log | Enter date, activity, positive minutes and energy after activity from 1 to 5. |
| F2 · History | Reopen the browser and see newest entries first. |
| F3 · Correct | Edit or delete any session and see the dashboard update immediately. |
| F4 · Find | Combine activity and date filters. |
| F5 · Goals | Set a target and compare minutes, activity mix, active days and progress over today and the preceding six days. |
| F6 · Alerts | See how many minutes remain and get a reminder after three inactive dates. |

The app opens without login. Entries stay in the current browser profile on that site. Clearing site data removes them. Use fictional records only.

## Project documents

- [Build plan and data decisions](PLAN.md)
- [Mobile design and motion](docs/DESIGN.md)
- [Acceptance tests and example week](docs/TESTS.md)
- [Release checklist, scoring and video](docs/SUBMISSION.md)

## Tools and credits

Planning used OpenAI ChatGPT and Codex with subagents, GitHub and its connector, Git, GitHub CLI, Bash, curl, Python and JavaScript. Design and workflow references include [DevForge](https://github.com/Affan0786isOP/DevForge) (AutoForge, CreativeForge, UIForge, AnimForge and QualityForge), [ComponentForge](https://github.com/Affan0786isOP/ComponentForge), [Ponytail](https://github.com/DietrichGebert/ponytail) and [Matt Pocock’s TDD guidance](https://github.com/mattpocock/skills). Built with React, TypeScript, Vite, Lucide React, Fontsource (Barlow Condensed and DM Sans), CSS and an original inline SVG. Development and verification used Node.js, npm, React type packages, Prettier, Node test runner, Python Playwright, Chromium and Pillow. See [package-lock.json](package-lock.json) for exact dependency versions. The redesign used the mobile, accessibility and anti-slop guides from [Agentic Awesome Skills](https://github.com/sickn33/agentic-awesome-skills/tree/85e53c5), with production hosting on Vercel. No app builder was used.

The streak counts consecutive active dates ending today or yesterday. The dashboard covers local dates, including today and the prior six days. The app uses localStorage and Web Locks where available. In browsers without Web Locks avoid editing in simultaneous tabs. There is no cloud backup.

By [Aadyant Bansal](https://aadyant-portfolio.vercel.app) · [GitHub](https://github.com/Ady5545)
