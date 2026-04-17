# CallDesk — Architecture Reference

## Overview
CallDesk is a React SaaS dashboard for call log management, built with Vite + TypeScript + Tailwind CSS v4.

## Tech Stack
- **Vite** — build tool, dev server
- **React 19** — UI library
- **TypeScript** — strict mode enabled
- **Tailwind CSS v4** — via `@tailwindcss/vite` plugin, imported with `@import "tailwindcss"` (no config file)
- **TanStack Query** — server-state management with simulated async fetches
- **React Router v6** — HashRouter for GitHub Pages compatibility
- **lucide-react** — icon library
- **clsx + tailwind-merge** — conditional className utility (`cn()`)

## Folder Structure
```
src/
  components/
    layout/         # AppShell, Sidebar, Topbar
    ui/             # Avatar, Badge, Skeleton, EmptyState, FilterBar, Pagination
    call-logs/      # CallLogsTable, CallLogRow, CallDetailPanel, RecordingPlayer
    users/          # UsersTable, UserRow
  hooks/
    useCallLogs.ts  # TanStack Query wrapping generated call log data
    useUsers.ts     # TanStack Query wrapping generated user data
    useFilter.ts    # Direction/status/search filter logic
    usePagination.ts# Page state + paginate() helper
  data/
    generate-call-logs.ts  # Seeded PRNG (mulberry32), 2000 call logs + 50 users
  pages/
    CallLogsPage.tsx  # Stat cards, filter bar, table, detail panel
    UsersPage.tsx     # Role filter bar + users table
  types/
    call-log.ts     # CallLog, CallDirection, CallStatus, CrmStatus
    user.ts         # User, UserRole, UserStatus
  lib/
    utils.ts        # cn, formatDuration, formatTimestamp, getInitials, hashColor
```

## Data Generation
All data is generated deterministically at module load time using `mulberry32` PRNG with fixed seeds:
- Seed `42` — 2000 call logs spanning 90 days, business-hours weighted timestamps
- Seed `99` — 50 users with roles (5 admin, 35 agent, 10 viewer)

## Key Design Decisions
- **No Tailwind config** — Tailwind v4 uses `@import "tailwindcss"` in CSS, zero config needed
- **Inline styles for design tokens** — color values are applied inline rather than via CSS variables to avoid Tailwind purging
- **HashRouter** — used for GitHub Pages compatibility (no server-side routing needed)
- **React.memo everywhere** — all components memoized; row components use custom `areEqual` comparators
- **Lazy loading** — `CallDetailPanel` and `RecordingPlayer` are lazy-loaded via `React.lazy`
- **Module-level constants** — `ALL_CALL_LOGS` and `ALL_USERS` generated once at module scope

## Routes
- `/` — Call Logs page (default)
- `/users` — Users management page
- `/recent`, `/devices` — Sidebar nav links (no routes implemented, placeholders)

## Deployment
GitHub Actions workflow at `.github/workflows/deploy.yml` deploys to GitHub Pages on push to `main`.
Live URL: https://kevinciang1006.github.io/calldesk
