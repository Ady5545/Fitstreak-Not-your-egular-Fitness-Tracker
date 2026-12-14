# StudySprint

StudySprint is a browser based study planner. Log time and confidence by subject, filter or correct past sessions, and track a study goal over today and the previous six days. The dashboard shows study time by subject, the lowest average confidence, and reminders based on the study log.

[Open StudySprint](https://studysprint-ady19.vercel.app)

Sessions and the goal are stored in the current browser. The app has no account or server.

## Run locally

```sh
npm ci
npm run dev
npm test
npm run build
```

## Optional accounts

Set the two public client values from `.env.example` in `.env.local` before building. In Supabase Auth, enable email and Google, set the site's URL and allowed redirect URLs, and configure the Google OAuth credentials in Supabase. In Google Cloud, register the callback URL shown in the Supabase Google provider settings. The Google client secret belongs in Supabase only.

Guests can use the full planner. Signing in establishes an account session. Study data stays in the current browser.

## Tools

StudySprint uses React, TypeScript, Vite, Tailwind CSS, Lucide, Vitest, Motion, and Supabase Auth. The animated goal percentage adapts Julien Thibeaut's MIT licensed Motion Primitives component featured on [21st.dev](https://21st.dev/@ibelick/components/animated-number). Codex assisted with planning and development using DevForge, Matt Pocock's skills, and Ponytail guidance. Vercel hosts the web build.
