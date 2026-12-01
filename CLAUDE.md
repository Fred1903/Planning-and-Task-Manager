# CLAUDE.md

Behavioral guidelines and project conventions.

---

## 0. Project

Personal planning app: day / week / month / year views, free-form to-do list, goal tracking, weekly review.
Single user. Works offline on every device, syncs when a connection is available.

Functional spec: **prompt.md** (in French). Read the relevant section before each task.

### Stack
- **Client**: React + Vite + TypeScript, installable PWA (vite-plugin-pwa)
- **Styling**: CSS Modules + CSS custom properties (design tokens). No Tailwind, no CSS-in-JS.
- **Local storage (client)**: IndexedDB via Dexie — the client's source of truth, the app must be fully usable offline
- **Sync server**: Node + Hono + SQLite (@libsql/client, prebuilt binaries: better-sqlite3 needs Visual Studio build tools on this PC) + Drizzle ORM. Runs locally (SQLite file) or deployed on Render free tier with a hosted Turso database (`DATABASE_URL`), see render.yaml. It also serves the built client, so app and API share one origin.
- **Auth**: single password (`APP_PASSWORD`, required on a non-loopback host) → signed token per device (stored in device-local meta, never synced), login rate-limited.
- **Sync protocol**: one `records` table (collection, id, updatedAt, seq, JSON data). Push = last-write-wins upsert; pull = records with seq > cursor, paged. Merge rule in /shared/src/sync.
- **Network access**: deployed on Render (HTTPS, any device), or locally through Tailscale (`tailscale serve`)
- **Recurrence**: own module in /shared/src/recurrence (daily / weekly on weekdays / monthly, interval, until). Not rrule: it works in UTC and causes off-by-one-day bugs with local dates.
- **Dates**: date-fns, local dates as "YYYY-MM-DD" strings, times as "HH:mm" | **Drag & drop**: @dnd-kit/core | **Tests**: Vitest
- **Prayer times**: computed on the client with adhan (offline, no network). Location and calculation method come from user settings.
- **Google Calendar**: read-only, through the calendar's secret iCal address (no OAuth: no Google Cloud project, no 7-day token expiry). The address is stored in the server's own table (server_settings), never synced. The server fetches and parses it with ical.js every 15 min and writes the occurrences as `calendarEvents` records (server-written only: devices pull them, the server rejects them in pushes).

### Targets
- iPhone (Safari, installed to home screen as a PWA)
- Desktop: Windows and Ubuntu (Chrome / Edge, installed as a PWA)
- All scripts and tooling must work on Windows AND Linux (no bash-only scripts, no hardcoded path separators).

### Structure (npm workspaces)
- /client → React PWA
- /server → sync API + SQLite database
- /shared → types, validation schemas and pure logic used by both sides (recurrence expansion, stats, sync merge)

## Language
All code, comments, variable names, file names, commit messages and technical documentation are written in English.
The user interface is in French. UI strings live in /client/src/i18n/fr.ts, never inline in components.

---

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them — don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

---

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked in the current task.
- No abstractions for single-use code.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Note: user-configurable data (categories, goals, themes, see section 5) IS requested — that is not speculative configurability.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

---

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it — don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: every changed line should trace directly to the user's request.

---

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

For multi-step tasks, state a brief plan:
1. [Step] → verify: [check]
2. [Step] → verify: [check]

The app is built in phases, one at a time. Do not start the next phase until the current one works and is tested:
1. Monorepo setup, data model, local DB, categories & sub-categories
2. Free-form to-do list
3. Day view
4. Week / month / year views, recurrence, drag & drop
5. Goal tracking and weekly review
6. Sync server + PWA install on iPhone
7. Prayer times
8. Google Calendar (read-only)
9. Schedule suggestions (never over Google events; may overlap prayer times)

Pure logic in /shared (recurrence, stats, sync merge) must have Vitest tests.

---

## 5. Project Rules

### No hardcoded user data
- No categories, sub-categories, goals, schedules, working days or colors written in code.
- Everything the user organizes is data, created/edited/deleted from the UI.
- First-launch example categories are seed data, fully editable and deletable.

### Single source of truth
- All views (day, week, month, year, to-do list, weekly review) read from the same local store.
- No view keeps its own copy of the data. A change anywhere is reflected everywhere.

### Offline-first & sync
- Every synced record has: `id` (UUID generated on the client), `createdAt`, `updatedAt`, `deletedAt` (soft delete — never hard-delete a synced record).
- Writes go to IndexedDB first; sync pushes/pulls changes since the last sync when online.
- Conflict resolution: last-write-wins per record, based on `updatedAt`.
- Sync failure must never block or break the UI.

### Recurrence
- Store the rule on the to-do + per-occurrence exceptions (`TodoOccurrence`: completion, cancellation, changed fields); expand occurrences at read time (`buildTodoInstances`).
- Occurrence ids are deterministic (`todoId:originalDate`) so two devices editing the same occurrence update the same record.
- Never materialize recurring occurrences as separate records (prevents duplicates on reload).
- Editing one occurrence must never alter the rest of the series unless the user chose "this and following" (which ends the series and starts a new one).
- Calendar UI works on `TodoInstance` (key + occurrenceDate) and goes through `instanceService`; whole to-dos go through `todoService`.

### Done vs scheduled
- Scheduled time and actually completed time are distinct fields. Only items explicitly validated by the user count as done.
- Weekly reviews are stored snapshots, not recomputed from changing data.

### External sources (Google Calendar)
- External data is fetched by the server only, never directly by the client (avoids CORS issues and keeps secrets off the client).
- Stored as read-only records, keyed by their external id (Google event UID) → re-fetching updates, never duplicates.
- Cached on the client through the normal sync, so it stays visible offline.
- Calendar connection: user setting, never hardcoded.
- Credentials and private URLs (OAuth tokens, iCal secret URL) stay server-side only, never in the client bundle or the repo.
- A failing external source must never break the app: show the last cached data and a discreet status.

### Prayer times
- Computed on the fly with adhan from the user's location and calculation method (settings). Not stored, not fetched.
- Prayer completion ("done" checkbox) is user data, keyed by date + prayer name, synced like any other record. Changing location or method must never reset it.
- Prayers never block a time slot: activities may overlap them, the UI must keep the prayer visible.

### Theming
- Components never use raw color values (#hex, rgb, named colors). Only semantic tokens: `var(--color-primary)`, `var(--color-surface)`, `var(--color-text-muted)`…
- All tokens (colors, spacing, radius, font sizes, shadows) are defined in /client/src/styles/tokens.css.
- Themes are defined in /client/src/styles/themes.css via `[data-theme="..."]`. Switching theme = changing one attribute.
- Category colors are user data, applied through a CSS variable on the element (`style={{ '--category-color': color }}`).

### Architecture
- Low coupling, high cohesion. One file = one responsibility.
- Max ~150 lines per file — if more, question the split.
- UI components contain no business logic: they call hooks, hooks call services.
- Client: DB access in /client/src/db only. Business logic in /client/src/services or /shared.
- Server: routes in /server/src/routes (no logic), logic in /server/src/services, DB access in /server/src/repositories.

---

## 6. Code Conventions

### TypeScript
- `strict: true` everywhere — zero `any`
- Shared domain types in /shared/types
- No type assertions (`as`) except in justified edge cases

### Naming
- Variables/functions: camelCase
- React components: PascalCase
- Files: kebab-case
- Global constants: UPPER_SNAKE_CASE

### Constants
- Zero magic values in code
- Client constants in /client/src/config/constants.ts, server constants in /server/src/config/constants.ts
- Examples: SYNC_INTERVAL_MS, DAY_START_HOUR, DEFAULT_THEME

### Responsive design
- Mobile-first: base styles for mobile (iPhone), media queries upward
- Breakpoints (only these): 640px (tablet), 1024px (desktop)
- Never use fixed pixel widths on layout containers
- Check every UI component at 375px, 768px and 1280px
- Touch targets minimum 44x44px
- Respect iPhone safe areas (`env(safe-area-inset-*)`)

### Comments
- Only when logic is non-obvious
- Zero comments that repeat what the code says
- Zero TODO left in delivered code

### Environment
- Zero secrets in code → always environment variables
- All env vars documented in .env.example
