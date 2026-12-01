# Planning-and-Task-Manager

Personal planning app (day / week / month / year views, to-do list, goals, weekly review).
Works offline on every device and syncs through a small server running on your PC.

- `client/` – React PWA (installable on iPhone, Windows, Ubuntu)
- `server/` – sync API + serves the built app (Node, Hono, SQLite via libsql)
- `shared/` – types and pure logic used by both

Requirements: Node.js 20+.

## Run it

```bash
npm install
npm start          # builds the app, then starts the server on http://127.0.0.1:8787
```

Data is stored in `server/data/planning.sqlite` (see `.env.example` to change port, host or folder).

## Use it on your phone (Tailscale)

The server only listens on this machine. [Tailscale](https://tailscale.com) makes it reachable,
over HTTPS, from your own devices only.

1. Install Tailscale on the PC and on the iPhone, signed in with the same account.
2. In the Tailscale admin console, enable **MagicDNS** and **HTTPS certificates**.
3. On the PC, with the server running:
   ```bash
   tailscale serve --bg 8787
   ```
   It prints the address, e.g. `https://my-pc.tail1234.ts.net`.
   Do **not** use `tailscale funnel`: it would make the app public.
4. On the iPhone, open that address in **Safari**, then Share → **Add to Home Screen**.
5. On the PC, open the same address in Chrome or Edge and install it (icon in the address bar).

Every device keeps its own copy of the data and works offline (even when the PC is off).
Changes sync every 30 seconds, when the network comes back and when the app is reopened.
Conflicts: the most recent change wins.

## Deploy for free (Render + Turso)

To reach the app from anywhere (phone, Windows, Ubuntu) without keeping a PC on:
the server runs on [Render](https://render.com) (free, sleeps after 15 min without use, ~1 min to wake up)
and the data lives in a [Turso](https://turso.tech) database (free, kept permanently).
The app keeps working offline meanwhile; only syncing waits for the server to wake up.

1. **Turso**: create an account and a database, then copy its URL (`libsql://…`) and create a token.
2. **Copy your current data** (once, from the PC that has `server/data/planning.sqlite`):
   ```powershell
   # Windows PowerShell
   $env:DATABASE_URL="libsql://…"; $env:DATABASE_AUTH_TOKEN="…"; npm run copy-to-hosted-db -w server
   ```
   ```bash
   # Linux / macOS
   DATABASE_URL="libsql://…" DATABASE_AUTH_TOKEN="…" npm run copy-to-hosted-db -w server
   ```
   It refuses to run if the hosted database already has data, so nothing is ever overwritten.
3. **Render**: create an account, then New → **Blueprint** → pick this GitHub repository (`render.yaml`).
   Fill in the three secrets it asks for: `APP_PASSWORD` (10 characters or more), `DATABASE_URL`, `DATABASE_AUTH_TOKEN`.
4. Open the `https://….onrender.com` address on each device, install it (Safari: Share → Add to Home Screen;
   Chrome/Edge: install icon in the address bar) and sign in once in Settings → Synchronisation.

Security: every API call needs the password-derived token; 5 wrong passwords lock an address out for 15 minutes;
changing `APP_PASSWORD` signs every device out. The server refuses to start on a public interface without a password.
Secrets stay in Render's settings, never in the repository.

## Demo data

To try the app with a realistic week (classes, sport, work, goals, 10 past weekly reviews):

```bash
npm run demo          # with the server running; dates are relative to today
npm run demo:remove   # removes it again (soft delete, synced to every device)
```

Running `npm run demo` again refreshes the same records (no duplicates). It reuses your categories
with the same names (Cours → Anglais / Maths, Sport, Travail, Temps libre) and only creates missing ones.
`demo:remove` also removes the weekly reviews of the 10 weeks before the current one.

## Google Calendar (read-only)

In Google Calendar (computer): Settings → your calendar → copy the **secret address in iCal format**,
then paste it in the app: Settings → Google Agenda. The address is stored by the server only
(`server/data`), never synced to devices. Events refresh every 15 minutes.

## Develop

```bash
npm run dev:server   # sync server on :8787 (restarts on change)
npm run dev          # app on http://localhost:5173, /api proxied to :8787
npm test             # shared + server tests
npm run typecheck
```
