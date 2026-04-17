# CallDesk

A React SaaS dashboard for call log management and team oversight.

**Live Demo:** [https://kevinciang1006.github.io/calldesk](https://kevinciang1006.github.io/calldesk)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Build | Vite 8 |
| UI | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| State | TanStack Query v5 |
| Routing | React Router v6 (HashRouter) |
| Icons | lucide-react |

## Features

- **Call Logs** — paginated table of 2,000 generated call records with filtering by direction, status, and search
- **Stat Cards** — total calls, average duration, answer rate, CRM sync rate
- **Detail Panel** — slide-in panel with recording player, CRM status, tags, and editable notes
- **Users** — team roster with role/status badges and activity data
- **Skeleton loading** — animated placeholders while data loads

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:5173/calldesk/](http://localhost:5173/calldesk/)

## Build

```bash
npm run build
```

Output goes to `dist/`. The app is configured with `base: '/calldesk/'` for GitHub Pages hosting.
