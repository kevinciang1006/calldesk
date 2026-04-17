# CallDesk — PRD & Claude Code Master Prompt

## Project Overview

**Name:** CallDesk  
**Purpose:** Portfolio demo for a Upwork contract (Revyr — call logs SaaS). Demonstrates pixel-accurate Figma implementation, reusable component systems, proper state management, loading/empty/error states, and production-quality React/TypeScript code.  
**Live target:** GitHub Pages (`https://kevinciang1006.github.io/calldesk`)  
**Time budget:** 1–2 days build

---

## Design Spec

### Palette
| Token | Value |
|---|---|
| Background primary | `#0D0F14` |
| Background surface | `#111420` |
| Background deep | `#080A0F` |
| Border subtle | `#1E2130` |
| Border default | `#2A2F42` |
| Accent blue | `#3D6BFF` |
| Text primary | `#E8EAF0` |
| Text secondary | `#9098B2` |
| Text muted | `#5A6480` |
| Text ghost | `#3D4460` |
| Success | `#2DCB8A` |
| Danger | `#FF5C5C` |
| Warning | `#E8A03A` |
| Info | `#6E8FFF` |

### Typography
- Display / labels / numbers: `Space Mono` (Google Fonts)
- UI body: `DM Sans` (Google Fonts)

### Component design rules
- All borders: `0.5px solid` border tokens
- Border radius: `6px` for inputs/badges/buttons, `10px` for cards/table, `8px` for nav items
- Status badges: colored background + colored text, never black text on colored bg
- Monospaced font for: durations, phone numbers, stat values, timestamps
- OnPush-equivalent: memoize everything with `React.memo`, `useMemo`, `useCallback`

---

## Screens

### 1. Call Logs (main view)
- 4 stat cards: Total Calls, Avg Duration, Answer Rate, CRM Synced
- Filter row: All / Inbound / Outbound / Missed / Today
- Search input
- Data table with columns: Avatar, Caller (name + number), Direction, Status badge, Duration, Time, CRM status
- Pagination (client-side, 25 per page)
- Loading skeleton (shimmer rows)
- Empty state (no results for active filter)

### 2. Call Detail (slide-over panel)
Triggered by clicking a row. Slides in from the right.
- Caller name, number, avatar
- Status badge + direction
- Duration, date/time
- Recording player stub (waveform visual + play/pause button, non-functional audio)
- CRM sync status with icon
- Call notes textarea (local state only)
- Tags (mock: "Follow-up", "Demo", "Support")
- Close button / click-outside-to-close

### 3. Users page (basic)
- Same table layout reuse
- Columns: Avatar, Name, Email, Role, Status, Last Active
- Demonstrates reusable `<DataTable>` component

---

## Component Architecture

```
src/
  components/
    layout/
      Sidebar.tsx          # Icon nav, active state
      Topbar.tsx           # Title + search + action buttons
      AppShell.tsx         # Sidebar + main area layout
    ui/
      Badge.tsx            # status badge variants: answered/missed/voicemail/transfer
      Avatar.tsx           # initials circle, color derived from name hash
      Button.tsx           # ghost / primary / icon variants
      Input.tsx            # search input
      Skeleton.tsx         # shimmer skeleton block
      EmptyState.tsx       # icon + message + optional action
      FilterBar.tsx        # pill filter buttons
      Pagination.tsx       # page number controls
    call-logs/
      CallLogsTable.tsx    # table shell + thead
      CallLogRow.tsx       # single row, memoized
      CallDetailPanel.tsx  # slide-over panel
      RecordingPlayer.tsx  # waveform stub + play/pause
    users/
      UsersTable.tsx
  hooks/
    useCallLogs.ts         # TanStack Query hook wrapping mock data
    useUsers.ts
    useFilter.ts           # filter + search state logic
    usePagination.ts
  data/
    call-logs.json         # 50 mock call log entries
    users.json             # 20 mock users
  pages/
    CallLogsPage.tsx
    UsersPage.tsx
  types/
    call-log.ts
    user.ts
  lib/
    utils.ts               # cn(), formatDuration(), getInitials(), hashColor()
  App.tsx
  main.tsx
```

---

## State Management

- **Server state:** TanStack Query (`@tanstack/react-query`) wrapping static JSON fetches — simulates real API with `staleTime`, loading, error states
- **UI state:** React `useState` / `useReducer` for filters, search, selected row, panel open
- **No global store needed** — prop drilling is fine at this scale, keeps it clean

---

## Mock Data Shape

### CallLog
```ts
type CallLog = {
  id: string
  caller: { name: string; number: string }
  direction: 'inbound' | 'outbound'
  status: 'answered' | 'missed' | 'voicemail' | 'transfer'
  duration: number // seconds, 0 if missed
  timestamp: string // ISO
  crmStatus: 'synced' | 'pending' | 'failed'
  device: string
  notes?: string
  tags?: string[]
}
```

### User
```ts
type User = {
  id: string
  name: string
  email: string
  role: 'admin' | 'agent' | 'viewer'
  status: 'active' | 'inactive'
  lastActive: string // ISO
  callCount: number
}
```

---

## Tech Stack

| | |
|---|---|
| Framework | React 19 + Vite |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui (used sparingly — Tooltip, ScrollArea only) |
| State | TanStack Query v5 + React useState |
| Routing | React Router v7 (hash router for GitHub Pages) |
| Fonts | Google Fonts: Space Mono + DM Sans |
| Icons | lucide-react |
| Linting | ESLint + Prettier |
| Deploy | GitHub Pages via GitHub Actions |

---

## Quality Requirements

- No `any` types — strict TypeScript throughout
- All components memoized where renders may cascade
- Loading state: shimmer skeleton on every data surface
- Empty state: meaningful message per context (no results / no calls today / etc.)
- Error state: inline error with retry option via TanStack Query `refetch`
- Responsive: works at 768px+ (table horizontally scrollable below 900px)
- Consistent spacing: use Tailwind spacing scale only, no arbitrary values
- No inline styles except for dynamic values (avatar color from hash)

---

## Vercel React Best Practices (from vercel-labs/agent-skills)

Apply all of these rules in the Claude Code prompt. Ordered by impact:

### CRITICAL — Async / Waterfall elimination
- **async-defer-await**: Move `await` into branches where it's actually used. Don't await at the top of a function if only one branch needs the result.
- **async-parallel**: Use `Promise.all()` for independent async operations — never sequential `await` when calls don't depend on each other.
- **async-cheap-condition-before-await**: Check cheap sync conditions before awaiting flags or remote values.
- **async-api-routes**: Start promises early, `await` late in API/handler routes.
- **async-suspense-boundaries**: Use `Suspense` to stream content where applicable.

### CRITICAL — Bundle size
- **bundle-barrel-imports**: Import directly from source files, avoid barrel (`index.ts`) re-exports that pull in unused code.
- **bundle-dynamic-imports**: Use dynamic `import()` for heavy components not needed on initial render (e.g., the RecordingPlayer waveform, CallDetailPanel).
- **bundle-analyzable-paths**: Prefer statically analyzable import paths to avoid broad bundle traces.

### HIGH — Re-render optimization
- **rerender-memo**: Wrap all pure components in `React.memo` with custom comparison where props are objects.
- **rerender-usememo**: Memoize derived data (filtered logs, paginated slice, computed stats) with `useMemo`. Deps arrays must be minimal and precise.
- **rerender-usecallback**: Wrap all event handlers passed to memoized children in `useCallback`.
- **rerender-stable-references**: Avoid creating new objects/arrays inline in JSX — they break memo.
- **rerender-context-split**: If using Context, split value and dispatch into separate contexts to prevent unnecessary re-renders.

### HIGH — Client-side data fetching
- **client-swr-dedup**: TanStack Query handles deduplication automatically — ensure `queryKey` arrays are stable and correctly scoped.
- **client-passive-event-listeners**: Use `{ passive: true }` on scroll/wheel event listeners.
- **client-event-listeners**: Deduplicate global event listeners (e.g., the Escape key handler in CallDetailPanel should be added once, not per render).
- **client-localstorage-schema**: Version and minimize any localStorage usage. Cache reads in memory — don't re-read on every render.

### MEDIUM — Rendering performance
- **rendering-resource-hints**: Add `<link rel="preconnect">` for Google Fonts in `index.html`.
- **rendering-script-defer-async**: Use `defer` or `async` on non-critical scripts.
- **rendering-lazy-state-init**: Use `useState(() => expensiveInit())` lazy initializer form for any state that requires computation on mount.

### MEDIUM — JavaScript performance
- **js-combine-loops**: Never chain multiple `.filter().map()` on the same array — combine into a single `.reduce()` or loop. Relevant for the filter + search + paginate pipeline in `useFilter.ts`.
- **js-length-check-first**: When comparing arrays, check `.length` first before expensive operations.
- **js-idle-callback**: Use `requestIdleCallback()` for non-critical work (e.g., pre-computing stats in the background).
- **js-cache-storage-reads**: Cache `localStorage`/`sessionStorage` reads in a module-level Map, not in component state.

### Applied to this project specifically
1. `CallDetailPanel` — lazy load with `React.lazy()` + `Suspense`, it's not needed on initial render
2. `RecordingPlayer` — lazy load, only rendered inside the detail panel
3. Stats computation (total, avg duration, answer rate, CRM %) — one single loop over the data array, not four separate `.filter()/.reduce()` chains
4. Filter + search pipeline in `useFilter.ts` — single-pass loop combining direction filter + status filter + search match
5. `useCallLogs` and `useUsers` TanStack Query keys — use stable string arrays, not inline objects
6. Escape key listener in `CallDetailPanel` — single `addEventListener` in one `useEffect`, cleaned up on unmount
7. Fonts — `<link rel="preconnect" href="https://fonts.googleapis.com">` already in spec, confirm it's in `index.html`

---

---

# CLAUDE CODE MASTER PROMPT

Paste the following as a single prompt into Claude Code:

---

```
Build a React SaaS dashboard called "CallDesk" — a call log management UI for a VoIP/CRM platform. This is a portfolio demo project. The code must be production-quality: no placeholders, no TODOs, all components fully implemented.

## Setup

Initialize the project with:
- React 19 + Vite + TypeScript (strict mode)
- Tailwind CSS v4
- TanStack Query v5
- React Router v7 (HashRouter — needed for GitHub Pages)
- lucide-react for icons
- shadcn/ui (init with dark theme, add only: tooltip, scroll-area, textarea)

Add to index.html <head>:
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">

Create a CLAUDE.md file at root with:
- Project overview and purpose
- Component architecture rules (memoize, no any, strict TS)
- Design token reference (colors, fonts)
- State management approach

## Design Tokens

Add these to your global CSS (index.css or app.css) as CSS variables and Tailwind theme extensions:

--color-bg-primary: #0D0F14
--color-bg-surface: #111420
--color-bg-deep: #080A0F
--color-border-subtle: #1E2130
--color-border-default: #2A2F42
--color-accent: #3D6BFF
--color-text-primary: #E8EAF0
--color-text-secondary: #9098B2
--color-text-muted: #5A6480
--color-text-ghost: #3D4460
--color-success: #2DCB8A
--color-danger: #FF5C5C
--color-warning: #E8A03A
--color-info: #6E8FFF

Font: DM Sans for all UI text. Space Mono for: stat values, phone numbers, durations, monospaced data.

## Folder Structure

src/
  components/
    layout/
      Sidebar.tsx
      Topbar.tsx
      AppShell.tsx
    ui/
      Badge.tsx
      Avatar.tsx
      Button.tsx
      Input.tsx
      Skeleton.tsx
      EmptyState.tsx
      FilterBar.tsx
      Pagination.tsx
    call-logs/
      CallLogsTable.tsx
      CallLogRow.tsx
      CallDetailPanel.tsx
      RecordingPlayer.tsx
    users/
      UsersTable.tsx
      UserRow.tsx
  hooks/
    useCallLogs.ts
    useUsers.ts
    useFilter.ts
    usePagination.ts
  data/
    call-logs.json
    users.json
  pages/
    CallLogsPage.tsx
    UsersPage.tsx
  types/
    call-log.ts
    user.ts
  lib/
    utils.ts
  App.tsx
  main.tsx

## Types (create in src/types/)

// call-log.ts
export type CallDirection = 'inbound' | 'outbound'
export type CallStatus = 'answered' | 'missed' | 'voicemail' | 'transfer'
export type CrmStatus = 'synced' | 'pending' | 'failed'

export interface CallLog {
  id: string
  caller: { name: string; number: string }
  direction: CallDirection
  status: CallStatus
  duration: number // seconds, 0 if missed
  timestamp: string // ISO 8601
  crmStatus: CrmStatus
  device: string
  notes?: string
  tags?: string[]
}

// user.ts
export type UserRole = 'admin' | 'agent' | 'viewer'
export type UserStatus = 'active' | 'inactive'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  lastActive: string // ISO 8601
  callCount: number
}

## Mock Data

### src/data/call-logs.json
**Do NOT hardcode 1,000 entries in JSON.** Instead, create a data generator:

Create `src/data/generate-call-logs.ts` — a deterministic generator function (seeded with a fixed value so output is stable across runs):

```ts
// generateCallLogs(count: number): CallLog[]
// Uses a seeded pseudo-random function (mulberry32 or similar) so data is
// always identical across runs — no randomness at runtime
export function generateCallLogs(count: number): CallLog[]
export function generateUsers(count: number): User[]
```

Then in `useCallLogs.ts`:
```ts
import { generateCallLogs } from '../data/generate-call-logs'
const ALL_LOGS = generateCallLogs(2000) // generated once at module level
```

And in `useUsers.ts`:
```ts
const ALL_USERS = generateUsers(50)
```

Generator rules:
- 2,000 call logs total
- Mix: inbound 58%, outbound 42%
- Status mix: answered 60%, missed 20%, voicemail 12%, transfer 8%
- CRM mix: synced 74%, pending 16%, failed 10%
- Caller name pool: 80 realistic names (US, UK, Brazilian, Indonesian, French mix)
- Phone number pool: matching country formats (+1, +44, +55, +62, +33)
- Durations: answered 30–900s, voicemail 10–60s, missed/transfer = 0
- Timestamps: spread across last 90 days with realistic business-hours weighting (more calls 9am–5pm)
- Devices: "iPhone 14", "iPhone 15 Pro", "Desk Phone", "Web App", "Android", "MacBook"
- 30% of answered calls have tags, 15% have notes

**Important:** module-level constant — `generateCallLogs(2000)` is called ONCE when the module loads, not on every render or query execution. This follows the Vercel `server-hoist-static-io` / module-level caching pattern.

### src/data/users.json → also generated
50 users via `generateUsers(50)`:
- Roles: 5 admin, 35 agent, 10 viewer
- Status: 42 active, 8 inactive
- callCount: 0–800

## Utility Functions (src/lib/utils.ts)

```ts
// cn() - class merging with clsx + tailwind-merge
export function cn(...inputs: ClassValue[]): string

// formatDuration(seconds: number): string
// 0 → "—", 65 → "1:05", 3661 → "1:01:01"
export function formatDuration(seconds: number): string

// formatTimestamp(iso: string): string
// Returns "09:42 AM" for today, "Yesterday 3:14 PM" for yesterday, "Apr 15 2:00 PM" for older
export function formatTimestamp(iso: string): string

// getInitials(name: string): string
// "James Morrison" → "JM", "Rafael" → "RA"
export function getInitials(name: string): string

// hashColor(name: string): { bg: string; text: string }
// Deterministic color from name — returns bg/text hex pair from a fixed palette of 6 options
// Palette options (bg, text):
// ['#1A1E30','#6E8FFF'], ['#0D2E1E','#2DCB8A'], ['#2A1212','#FF5C5C'],
// ['#261E0E','#E8A03A'], ['#1E1026','#C084FC'], ['#0E1E26','#38BDF8']
export function hashColor(name: string): { bg: string; text: string }
```

## Components

### src/components/ui/Avatar.tsx
- Props: name: string, size?: 'sm' | 'md' (default md)
- sm: 24px, md: 32px
- Shows initials using getInitials()
- Background/text color from hashColor()
- Fully memoized with React.memo

### src/components/ui/Badge.tsx
- Props: variant: 'answered' | 'missed' | 'voicemail' | 'transfer' | 'active' | 'inactive' | 'admin' | 'agent' | 'viewer'
- Each variant has specific bg + text color (no generic gray)
- answered: bg #0D2E1E text #2DCB8A
- missed: bg #2A1212 text #FF5C5C
- voicemail: bg #1A1E30 text #6E8FFF
- transfer: bg #261E0E text #E8A03A
- active: bg #0D2E1E text #2DCB8A
- inactive: bg #1E1E1E text #5A6480
- admin: bg #1A1E30 text #6E8FFF
- agent: bg #111420 text #9098B2
- viewer: bg #111420 text #5A6480
- Font: Space Mono, 11px, font-weight 700
- Padding: 2px 8px, border-radius 4px

### src/components/ui/Skeleton.tsx
- Props: className?: string
- Shimmer animation (CSS keyframe: opacity 0.4→1→0.4, 1.5s infinite)
- Background: #1E2130
- Used as skeleton blocks inside table rows

### src/components/ui/EmptyState.tsx
- Props: icon: LucideIcon, title: string, description: string, action?: { label: string; onClick: () => void }
- Centered layout, icon at 32px in muted color, title in text-primary, description in muted

### src/components/ui/FilterBar.tsx
- Props: filters: { label: string; value: string }[], active: string, onChange: (v: string) => void
- Pill buttons, active state: bg #1A1F2E border #3D6BFF text #3D6BFF
- Inactive: transparent bg, border #2A2F42, text #9098B2

### src/components/ui/Pagination.tsx
- Props: total: number, page: number, pageSize: number, onChange: (p: number) => void
- Shows "Showing X–Y of Z"
- Max 5 page number buttons visible at once with ellipsis
- Previous/Next arrows

### src/components/layout/Sidebar.tsx
- Fixed width 52px, bg #080A0F, border-right subtle
- Logo at top: "Rv" in Space Mono, bg #3D6BFF, 28px square, rounded-lg
- Nav icons (lucide): PhoneCall (call logs), Clock (recent), Users, LayoutGrid (devices)
- Active state: bg #1A1F2E
- Icons 16px, color muted, active color #E8EAF0
- No text labels — icons only

### src/components/layout/Topbar.tsx
- Props: title: string, onSearch?: (q: string) => void, actions?: ReactNode
- Title in Space Mono 12px uppercase letter-spacing
- Search input: 160px wide, #111420 bg, border default, DM Sans 12px
- Right slot for action buttons

### src/components/layout/AppShell.tsx
- Sidebar (fixed left) + main area (flex-col: Topbar + scrollable content)
- Full viewport height
- Background: #0D0F14

### src/components/call-logs/CallLogRow.tsx
- Renders one CallLog row
- Columns: Avatar+name+number, direction with arrow icon, status Badge, duration (Space Mono), formatted time, CRM status dot+label
- Direction arrow: inbound = up-right green, outbound = down-left red
- CRM dot: 6px circle, color matches status (green/orange/red)
- Hover: bg #151A28
- onClick: receives callLog, calls onSelect(callLog)
- React.memo with custom comparison

### src/components/call-logs/CallLogsTable.tsx
- Props: logs: CallLog[], isLoading: boolean, onSelect: (log: CallLog) => void
- Grid columns: 32px 1.6fr 1fr 90px 80px 80px 90px
- Thead: 34px height, column labels in Space Mono 11px ghost color uppercase
- When isLoading: render 8 skeleton rows (each column gets a Skeleton block of appropriate width)
- When empty: render EmptyState with PhoneOff icon
- Table bg #111420, border subtle, rounded-[10px], overflow hidden
- 0.5px border between rows (except last)

### src/components/call-logs/RecordingPlayer.tsx
- Props: duration: number (seconds), hasRecording: boolean
- If no recording (missed calls): show "No recording" in muted text
- If has recording: show a fake waveform (SVG — 40 vertical bars of random heights, color #3D6BFF at 40% opacity) + play/pause button (PhoneCall/Pause lucide icon) + duration display
- Play/pause is UI-only state, no actual audio

### src/components/call-logs/CallDetailPanel.tsx
- Props: log: CallLog | null, onClose: () => void
- Fixed panel, slides in from right (CSS transition: transform translateX)
- When log is null: panel is offscreen (translateX(100%))
- When log is set: translateX(0)
- Width: 380px
- Background: #111420, border-left subtle
- Sections:
  1. Header: Avatar (md), caller name + number, close button (X icon)
  2. Meta row: direction badge, status badge, timestamp
  3. Recording player (RecordingPlayer component)
  4. CRM status card: icon + status label + "Last synced: X min ago"
  5. Tags: pill list (read-only, color accent)
  6. Notes: shadcn/ui Textarea, local state, placeholder "Add call notes..."
- Click outside to close (useEffect + mousedown listener)
- Backdrop: semi-transparent overlay on mobile, none on desktop

### src/pages/CallLogsPage.tsx
- Uses useCallLogs() hook
- Uses useFilter() hook for direction/status/search filter
- Uses usePagination() hook (25 per page)
- 4 stat cards at top (Total Calls, Avg Duration, Answer Rate, CRM Synced)
  - Stat values computed from full unfiltered dataset
  - Average duration: exclude missed calls (duration 0)
  - Answer rate: answered / total * 100, displayed as "78%"
  - CRM synced: synced / total * 100
- FilterBar with: All, Inbound, Outbound, Missed, Today
- Search input
- CallLogsTable
- Pagination
- CallDetailPanel (selected log state, null when closed)

### src/pages/UsersPage.tsx
- Uses useUsers() hook
- Table with columns: Avatar, Name+Email, Role badge, Status badge, Last Active, Call Count
- Same table styles, reuse Skeleton and EmptyState
- Filter: All, Admin, Agent, Viewer

## Hooks

### src/hooks/useCallLogs.ts
```ts
import { useQuery } from '@tanstack/react-query'
import type { CallLog } from '../types/call-log'

const fetchCallLogs = async (): Promise<CallLog[]> => {
  // Simulate network delay
  await new Promise(r => setTimeout(r, 600))
  const data = await import('../data/call-logs.json')
  return data.default as CallLog[]
}

export function useCallLogs() {
  return useQuery({
    queryKey: ['call-logs'],
    queryFn: fetchCallLogs,
    staleTime: 30_000,
  })
}
```

### src/hooks/useUsers.ts
Same pattern for users.json.

### src/hooks/useFilter.ts
```ts
// Manages direction filter + status filter + search query
// Returns: { direction, status, search, setDirection, setStatus, setSearch, filterLogs }
// filterLogs(logs: CallLog[]): CallLog[] — applies all active filters
// "Today" filter: checks if timestamp is same calendar day as now
```

### src/hooks/usePagination.ts
```ts
// Returns: { page, setPage, pageSize, paginate }
// paginate(items: T[]): T[] — slices to current page
// Resets to page 1 when deps change (accept resetDeps?: unknown[])
```

## Routing (App.tsx)

```tsx
<HashRouter>
  <AppShell>
    <Routes>
      <Route path="/" element={<CallLogsPage />} />
      <Route path="/users" element={<UsersPage />} />
    </Routes>
  </AppShell>
</HashRouter>
```

Active route detection in Sidebar for highlight state.

## GitHub Actions Deployment

Create .github/workflows/deploy.yml:
- Trigger: push to main
- Steps: checkout, setup Node 20, npm ci, npm run build, deploy dist/ to gh-pages branch using peaceiris/actions-gh-pages@v3
- vite.config.ts: set base to '/calldesk/'

## README.md

Include:
- Project title + one-line description
- Live demo link: https://kevinciang1006.github.io/calldesk
- Screenshot placeholder note
- Tech stack list
- Local dev instructions: npm install, npm run dev
- Architecture decisions section (TanStack Query for server state simulation, HashRouter for GH Pages, component memoization strategy)

## Mock Data — Generator (not static JSON)

Do NOT write 2,000 entries as static JSON. Create `src/data/generate-call-logs.ts`:

```ts
// Seeded PRNG (mulberry32) — same seed = same output every time, no runtime randomness
function mulberry32(seed: number) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

export function generateCallLogs(count: number): CallLog[]
export function generateUsers(count: number): User[]
```

Generator specs:
- 2,000 call logs, 50 users
- Caller name pool of 80 names (international: US, UK, Brazilian, Indonesian, French)
- Phone number pool matching country codes
- Status distribution: answered 60%, missed 20%, voicemail 12%, transfer 8%
- CRM distribution: synced 74%, pending 16%, failed 10%
- Timestamps: last 90 days, weighted toward 9am–5pm business hours
- Devices: "iPhone 14", "iPhone 15 Pro", "Desk Phone", "Web App", "Android", "MacBook"
- 30% of answered calls have tags, 15% have notes

**Critical (Vercel module-level caching rule):** Call the generator at module level, NOT inside a hook or component:

```ts
// useCallLogs.ts
import { generateCallLogs } from '../data/generate-call-logs'

// Generated ONCE when module loads — never recreated on re-renders
const ALL_CALL_LOGS = generateCallLogs(2000)

export function useCallLogs() {
  return useQuery({
    queryKey: ['call-logs'],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 600)) // simulate network
      return ALL_CALL_LOGS
    },
    staleTime: 30_000,
  })
}
```

## Vercel React Best Practices — Apply All of These

Follow the rules from https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices

### CRITICAL — Async / No waterfalls
- Never await sequentially when calls are independent — use Promise.all()
- Move await into branches where it's actually needed, not at the top of every function
- Start promises early, await late

### CRITICAL — Bundle size
- Import directly from source files — no barrel index.ts re-exports
- Lazy load CallDetailPanel and RecordingPlayer with React.lazy() + Suspense — they are not needed on initial render:
  ```ts
  const CallDetailPanel = React.lazy(() => import('./CallDetailPanel'))
  // Wrap in <Suspense fallback={null}> in CallLogsPage
  ```
- Use dynamic import() for any component >10KB not needed at page load

### HIGH — Re-render optimization
- Every component that receives props and renders data: wrap in React.memo()
- For components receiving object props (CallLog, User): write custom comparison function
- All event handlers passed to memoized children: useCallback()
- All derived data (filtered list, paginated slice, computed stats): useMemo()
- Never create inline objects or arrays in JSX props — they create new references every render and break memo

### HIGH — Single-pass data pipeline (critical for 2,000 records)
The filter + search + stats computation MUST be done efficiently:

```ts
// WRONG — 4 separate passes over 2,000 items:
const filtered = logs.filter(filterByDirection)
const searched = filtered.filter(filterBySearch)
const totalCalls = logs.length
const avgDuration = logs.filter(l => l.status === 'answered').reduce(...)

// CORRECT — stats in one pass, filter in one pass:
const stats = useMemo(() => {
  let answeredCount = 0, totalDuration = 0, syncedCount = 0
  for (const log of logs) {
    if (log.status === 'answered') { answeredCount++; totalDuration += log.duration }
    if (log.crmStatus === 'synced') syncedCount++
  }
  return { total: logs.length, answeredCount, avgDuration: totalDuration / answeredCount, syncedRate: syncedCount / logs.length }
}, [logs])

const filtered = useMemo(() => {
  const q = search.toLowerCase()
  return logs.filter(log => {
    if (direction !== 'all' && log.direction !== direction) return false
    if (status !== 'all' && log.status !== status) return false
    if (q && !log.caller.name.toLowerCase().includes(q) && !log.caller.number.includes(q)) return false
    return true
  })
}, [logs, direction, status, search])
```

### MEDIUM — Event listener hygiene
- Escape key handler in CallDetailPanel: single addEventListener in one useEffect, removed on cleanup
- Never add global event listeners inside render — only in useEffect with cleanup

### MEDIUM — Lazy state initialization
- Any useState that requires computation: use initializer form
  ```ts
  // Wrong:
  const [x, setX] = useState(expensiveComputation())
  // Correct:
  const [x, setX] = useState(() => expensiveComputation())
  ```

### LOW — Resource hints
- Confirm index.html has: `<link rel="preconnect" href="https://fonts.googleapis.com">` and `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`

## Quality Checklist (implement all)

- [ ] No `any` types anywhere — use `unknown` + type narrowing if needed
- [ ] All data-rendering components wrapped in React.memo
- [ ] useMemo for filtered + paginated data derivations (single-pass)
- [ ] useCallback for event handlers passed to memoized children
- [ ] CallDetailPanel and RecordingPlayer lazy loaded with React.lazy + Suspense
- [ ] Module-level data generation — ALL_CALL_LOGS constant, not recreated per render
- [ ] Stats computed in single loop, not multiple .filter() chains
- [ ] Loading skeletons on CallLogsTable and UsersTable
- [ ] Empty state on both tables (no results for filter)
- [ ] Error state with retry: if useQuery returns isError, show inline error + refetch button
- [ ] formatDuration handles edge cases: 0 → "—", very long calls
- [ ] formatTimestamp handles today/yesterday/older correctly
- [ ] Pagination resets to page 1 on filter/search change
- [ ] CallDetailPanel closes on Escape key — single useEffect listener with cleanup
- [ ] All interactive elements have cursor-pointer
- [ ] Focus-visible outlines on keyboard-navigable elements
- [ ] tsconfig.json: strict: true, noImplicitAny: true
- [ ] No console.log in production code
- [ ] No barrel index.ts re-exports — direct imports only
- [ ] No inline object/array literals in JSX props on memoized components
```

---

## Post-Build Checklist

1. `npm run build` — no TypeScript errors
2. Test locally: all filters work, pagination resets, detail panel opens/closes
3. Deploy to GitHub Pages
4. Confirm live URL works: `https://kevinciang1006.github.io/calldesk`
5. Take a screenshot for cover letter

---

## Application Notes

Reference in cover letter:
- "Built CallDesk, a call log SaaS dashboard (live: kevinciang1006.github.io/calldesk) using React 19, TypeScript strict mode, TanStack Query, and Tailwind — designed to match Revyr's domain"
- Mention: reusable DataTable pattern, Badge/Avatar component system, loading skeletons, empty/error states
- Mention: consistent design system (CSS variables, Space Mono for data, DM Sans for UI)
