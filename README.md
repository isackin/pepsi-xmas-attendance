# PCPPI Christmas Party Attendance

PCPPI Christmas Party attendance app built with **Bun**, **Next.js**, **Tailwind**, **shadcn/ui**, and **React Bits**. Employee data and admin users live in **Google Sheets**. Deploy target: **Vercel**.

## Stack

- Runtime / scripts: Bun
- Framework: Next.js App Router + TypeScript
- UI: Tailwind CSS + shadcn/ui + React Bits
- Database: Google Sheets (`Employees`, `Admins`, `Meta`)
- Auth: iron-session (admin only)
- QR: guest pass links + admin-only door scanner

## Prerequisites

1. [Bun](https://bun.sh) (`bun --version`)
   - Installer puts Bun in `%USERPROFILE%\.bun\bin`
   - If `bun` is not recognized in a new PowerShell tab, add that folder to your User PATH, then reopen the terminal:
     ```powershell
     $env:Path = "$env:USERPROFILE\.bun\bin;$env:Path"
     ```
2. Google Cloud project with **Sheets API** enabled
3. Service account JSON key shared as **Editor** on the spreadsheet
4. Spreadsheet: [Pepsi Attendance Sheet](https://docs.google.com/spreadsheets/d/1VgffDOq5w7w4LXRWn-g60sfes_1Or8sanExFbtux1vY/edit)

Do **not** commit service-account JSON files (e.g. `gen-lang-client-*.json`). They are gitignored.

## Setup

```bash
bun install
cp .env.example .env.local
```

Fill `.env.local` (see `.env.example`):

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` locally; production URL on Vercel |
| `SESSION_SECRET` | Long random string |
| `GOOGLE_SHEETS_ID` | Spreadsheet ID |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account email |
| `GOOGLE_SERVICE_ACCOUNT_JSON_PATH` | Local path to SA JSON (dev) |
| `GOOGLE_PRIVATE_KEY_B64` | Base64 private key (preferred on Vercel) |

Share the Google Sheet with the service account email as **Editor** (example: `sheets-integration@....iam.gserviceaccount.com`).

Seed the sheets:

```bash
bun run seed:admins
bun run seed:employees
```

Health check: `GET /api/health`

## Scripts

```bash
bun run dev              # local server
bun run build            # production build
bun run start            # serve build
bun run lint             # eslint
bun run seed:admins      # write bcrypt admin hash to Admins sheet
bun run seed:employees   # seed sample employees as Absent
```

## Admin login (seed)

- Email: `pepsiadmin@gmail.com`
- Password: `pepsi-pata`

Password is stored as a **bcrypt hash** in the Admins sheet (never plaintext).

## App routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing |
| `/login` | Public | Admin login |
| `/admin` | Admin | Employee table, QR actions, reset |
| `/admin/scan` | Admin | Camera QR scanner |
| `/e/[slug]` | Public | Guest pass QR (display only) |
| `/api/health` | Public | Sheets connectivity check |

## Check-in model

- Admin-only: guests share/show their QR; **only `/admin/scan`** marks Present
- Opening `/e/[slug]` shows the guest pass — it does **not** check them in
- Default status is blank; **Finalize** marks unchecked guests Absent and downloads a Present/Absent PDF
- Single event: use **Reset attendance** to clear everyone back to blank
- Timestamps use **Asia/Manila**

## Mobile QA checklist

- [ ] iOS Safari: login, admin table, copy link, QR download (clipboard image may fall back to download)
- [ ] iOS Safari: `/admin/scan` camera permission + file upload fallback
- [ ] Android Chrome: camera scan + vibrate feedback on Present
- [ ] Facebook / Instagram in-app browser: open `/e/<slug>` and confirm it shows QR only (no self check-in)
- [ ] Offline: disconnect network and confirm offline toast appears
- [ ] Reduced motion: OS setting on — Aurora becomes static gradient
- [ ] Landscape tablet: scan page uses wide viewfinder layout
- [ ] Safe areas: sticky admin bottom bar clears home indicator on iPhone

## Deploy (Vercel)

1. Push to [isackin/pepsi-xmas-attendance](https://github.com/isackin/pepsi-xmas-attendance.git)
2. Import the repo in Vercel
3. Set install command to `bun install` (or keep npm if preferred)
4. Add the same env vars as `.env.local` (use `GOOGLE_PRIVATE_KEY_B64` on Vercel)
5. Deploy and verify `/api/health`, login, QR, and admin scan check-in
6. Keep Deployment Protection off (or allowlist) so public `/e/*` guest passes work

## Sheet tabs expected

1. **Employees** — `id`, `fullName`, `slug`, `status`, `checkedInAt`, `checkedInVia`, `notes`
2. **Admins** — `email`, `passwordHash`, `name`, `active`
3. **Meta** — `eventName`, `eventActive`, `lastResetAt`

## License

Private event app. Pepsi logo is a trademark of PepsiCo; used here for branded event UI only.
