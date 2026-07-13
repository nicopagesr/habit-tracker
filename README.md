# Daily Habit Tracker

A simple daily habit tracker built for a university project.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Browser `localStorage` only — no database, no authentication, no backend

## Features

- Add habits
- Mark habits as completed / not completed
- Delete habits
- KPI panel showing total habits, completed habits, and completion percentage
- All data is saved in the browser's `localStorage`, so it persists across page reloads

## Getting Started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

All of the app logic lives in a single file: [app/page.tsx](app/page.tsx).
