# Daily Habit Tracker

A simple, single-page daily habit tracker built as a university project. Users can add habits, mark them complete for the day, delete them, and monitor their progress through a live Data & Insights dashboard — all without a backend, database, or authentication.

## Project Overview

This application lets a user track daily habits (e.g. "Drink water", "Read 10 pages") entirely in the browser. Every habit records the specific days it was completed, which powers a small analytics panel showing totals, today's completion rate, weekly progress, and a current streak. All data is persisted client-side using the browser's `localStorage`, so the app requires no server, no database, and no sign-in.

## Features

- Add new habits through a simple form
- Mark a habit as done/not done for the current day
- Delete habits
- Automatic persistence to `localStorage` (data survives page reloads)
- Backward-compatible data migration for habits saved under an older data format
- **Data & Insights panel** with five live KPIs:
  - Total Habits
  - Completed Today
  - Completion Percentage
  - Habits Completed This Week
  - Current Streak (consecutive days with at least one habit completed)
- Responsive layout (mobile, tablet, and desktop)

## Technologies Used

- [Next.js](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- Browser `localStorage` (no database, no backend, no external UI libraries)

## Project Structure

```
.
├── app/
│   ├── layout.tsx      # Root layout and page metadata
│   ├── page.tsx        # Entire application: state, KPI logic, and UI
│   ├── globals.css      # Tailwind entry point and base styles
│   └── favicon.ico
├── public/              # Static assets
├── package.json
├── tsconfig.json
├── next.config.ts
├── eslint.config.mjs
└── README.md
```

All application logic intentionally lives in a single file, [app/page.tsx](app/page.tsx), to keep the project easy to read and beginner-friendly.

## Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/nicopagesr/habit-tracker.git
cd habit-tracker
npm install
```

## Running Locally

Start the development server:

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

To create a production build:

```bash
npm run build
npm run start
```

## Deployment on Vercel

1. Push the repository to GitHub.
2. Go to [vercel.com](https://vercel.com) and import the GitHub repository.
3. Vercel automatically detects the Next.js framework — no additional configuration is required.
4. Click **Deploy**. Once the build finishes, Vercel provides a live production URL.
5. Every subsequent push to the main branch triggers a new automatic deployment.

## Git Workflow

Standard local Git workflow used throughout the project:

```bash
git init
git add .
git commit -m "Initial habit tracker with KPI dashboard"
git branch -M main
git remote add origin https://github.com/nicopagesr/habit-tracker.git
git push -u origin main
```

Subsequent changes follow the same add/commit/push cycle:

```bash
git add .
git commit -m "Add KPI dashboard and habit improvements"
git push
```

## AI Assistance

This project was developed with the help of two AI coding assistants:

- **Claude Code** was used as the primary pair-programmer for the entire implementation: scaffolding the Next.js/TypeScript/Tailwind project, writing and refactoring `app/page.tsx`, designing the habit data model (including the migration from a single `completed` boolean to a `completedDates` history), implementing the KPI calculations (completion percentage, weekly total, streak), improving the UI/UX, verifying the app in a live browser preview, and managing the Git workflow (init, commits, remote, troubleshooting the push).
- **ChatGPT** was used earlier in the process for planning support — structuring the assignment requirements, brainstorming possible feature improvements (streaks, weekly summaries, dashboard layout ideas), and drafting the written plan before implementation began in Claude Code.

## Main Prompts Used

A representative sample of the prompts used during development:

1. "Build a very simple daily habit tracker using Next.js App Router, TypeScript, Tailwind CSS, and localStorage only — no database, no authentication, no external UI libraries. Allow adding, completing, and deleting habits, and show a KPI panel with total habits, completed habits, and completion percentage."
2. "In my Next.js habit tracker, change the Habit type so each habit stores an array of completion dates instead of a single boolean. Update add/toggle/delete logic so toggling only affects today. Add calculations for habits completed today, completion percentage, total habits completed in the last 7 days, and current daily streak."
3. "Add a 'Data & Insights' panel above the habit list showing 5 KPI cards: Total Habits, Completed Today, Completion %, Completed This Week, Current Streak. Use a responsive grid that stacks on mobile and spreads to 5 columns on desktop."
4. "Improve the visual design of the habit cards and buttons: better spacing, rounded corners, subtle hover/transition states, clearer typography hierarchy, and make sure the layout is responsive on mobile. Don't add any new dependencies."
5. "Initialize a Git repository, commit the project, add the GitHub remote, and push it."

## Challenges and Solutions

**Challenge: GitHub push authentication failure.**
When first attempting to push the repository with `git push -u origin main`, the push failed with the error:

```
fatal: could not read Username for 'https://github.com': Device not configured
```

This happened because HTTPS authentication with GitHub no longer accepts a plain account password — GitHub requires a **Personal Access Token (PAT)** (or an equivalent credential/SSH key) for command-line pushes, and no credentials were configured in the environment.

**Solution:** A Personal Access Token was generated from GitHub's Developer Settings (Settings → Developer settings → Personal access tokens) and used as the password when Git prompted for HTTPS credentials. This authenticated the push successfully and allowed subsequent pushes to complete without further prompts.

## Self Evaluation

Working on this project reinforced how a small, well-scoped app can still involve real engineering decisions: choosing a data model that supports future features (switching from a single boolean to a list of completion dates to enable streaks), keeping derived state (KPIs) simple and calculated directly from source data rather than duplicated in separate state variables, and writing beginner-friendly code without over-engineering. I also learned firsthand how Git/GitHub authentication works over HTTPS and why Personal Access Tokens are now required instead of passwords. Overall, the project improved my understanding of React state management, Tailwind-based responsive design, and the practical Git workflow needed to take a project from a local folder to a deployed, version-controlled application.
