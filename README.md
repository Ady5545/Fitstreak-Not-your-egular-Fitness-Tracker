# StudySprint

StudySprint is a browser-first study workspace for building a realistic study rhythm. It keeps the IAIB 2026 StudySprint requirements at its core and gives students a clear next step, a focus timer, and transparent review insights.

[Open StudySprint](https://studysprint-ady19.vercel.app)

## Study workspace

- **Today (`/`)** — rolling seven-day total, weekly goal, subject distribution, weakest-confidence subject, and responsive reminders.
- **Study log (`/planner`)** — add, edit, and delete sessions; filter history by subject and inclusive date range.
- **Insights (`/insights`)** — review recent subject confidence, study rhythm, and a simple explainable revision suggestion based on logged data.
- **Focus room (`/focus`)** — complete a 15, 25, or 45 minute sprint and save it directly into the study log.
- **Account (`/login`)** — optional email/password and Google sign-in. Students can use every planner feature as guests.

Sessions and goals remain in the current browser. Authentication does not sync study data. Account controls require the two public Supabase API values, email auth, and Google OAuth configuration. Copy `.env.example` to `.env.local`, add the URL and anon key from Supabase Project Settings → API, then set the Supabase Site URL and redirect URL to `https://studysprint-ady19.vercel.app/login`. Add the same two `VITE_` values to the Vercel project for Production and redeploy. Never put a Supabase service-role key in Vite or Git.

## Design direction

The interface uses an editorial study-field-guide style informed by DevForge UI/UX Pro Max: evergreen `#123426`, warm paper `#f5f3e9`, lime `#d6ef55`, and ink `#18382d`. The session-green direction follows the supplied green-and-lime emblem; ink/paper contrast is 11.49:1 and lime/evergreen is 10.57:1. Exactly three type families set the hierarchy: Playfair Display (display), Source Serif 4 (interface and body), and JetBrains Mono (data labels). Motion is short and purposeful, with reduced-motion support and a static content baseline.

## Run locally

```sh
npm ci
npm run dev
npm run build
```

`npm test` runs the existing domain test suite.

## Stack and attribution

React, TypeScript, Vite, Tailwind CSS, Lucide, Motion, Supabase Auth, and Vitest. The goal progress number adapts Julien Thibeaut's MIT-licensed [Motion Primitives animated number](https://21st.dev/@ibelick/components/animated-number). Google Fonts supplies the three type families. Vercel hosts the web build. Codex assisted with planning and implementation using DevForge, Matt Pocock's skills, and Ponytail guidance.
