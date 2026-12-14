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

## Tools

StudySprint uses React, TypeScript, Vite, Tailwind CSS, Lucide icons, and Vitest. Codex assisted with planning and development using DevForge, Matt Pocock's skills, and Ponytail guidance. 21st.dev informed component selection. The current implementation uses local UI components because the registry requires authenticated access. Vercel hosts the web build.
