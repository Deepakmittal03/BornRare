# BornRare — Discover How Rare You Are 

**Tagline:** *Discover How Rare You Are.*  
**Secondary Tagline:** *Billions of people. One birthday identity.*

BornRare is a full-stack Next.js (App Router) personalized birthday analytics, interactive data exploration, and shareable digital identity card platform backed by verified daily birth datasets.

---
 
## Key Features

- **Real Birthday Rarity Engine**: Exposure-normalized frequency, competition ranking across all 366 calendar days, deterministic 0–100 rarity scores, leap-day transparency, and observed exact-date counts (`85,712,738` US births from CDC/NCHS 1994–2003 & US SSA 2000–2014).
- **Privacy-by-Design Discovery Form (`/discover`)**: Accountless use, strict calendar/leap-year validation, optional explicit storage consent, age-appropriate minor safeguard (`< 13` never persists PII), Cloudflare Turnstile bot protection support, and one-time deletion tokens.
- **Spotify Wrapped-Inspired Report (`/results`)**: Circular score gauge, country vs. reference breakdown, birthday twins separation (same day/month vs. exact date), live birthday countdown with Feb 29 celebration preference, `.ics` calendar export, life milestones (including 10,000 days & 1 billion approximate seconds), deterministic Birthday Aura, and Wikimedia *On This Day* integration.
- **Card Customization & Sharing Studio (`/customize`, `/share/[token]`)**: 8 distinct themes + unlocked *Birthday Special* mode, safe privacy defaults, QR code generation, PNG/JPEG/WebP exports at 6 platform presets (`1080×1920`, `1080×1080`, `1080×1350`, `1200×627`, `1600×900`), server-side SVG card fallback, and opaque-token public share links with revocation.
- **Birthday Battle (`/battle`)**: Head-to-head comparison on the exact same dataset scope, winner reveal, Recharts chart, and battle card download.
- **Birthday Explorer (`/explore`) & Leaderboards (`/leaderboard`)**: Interactive 366-day heatmap, monthly & weekday charts, CSV dataset export, statistical rankings, and moderated opt-in community leaderboard.
- **Google Sheets & Excel Integration**: Automatic row synchronization (columns A–W with Name, DOB, and Country in separate columns), spreadsheet formula injection protection, duplicate prevention, retry queue, and admin `.xlsx` / `.csv` exports.
- **Protected Admin Console (`/admin`)**: Overview KPIs, submission filtering & deletion, analytics charts, CSV dataset importer, Google Sheets sync monitor, feedback & audit logs, and retention settings.

---

## Local Installation

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Copy environment template
cp .env.example .env.local

# 3. Build and validate the real birth datasets
npm run datasets:build
npm run datasets:validate

# 4. Run development server
npm run dev
```

Visit `http://localhost:3000`.

### Local Development Mode (Without External Credentials)

When `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` are not set, BornRare automatically runs in safe local development mode using `.local-data/bornrare-store.json` (git-ignored) so all user flows, consent storage, share card creation/revocation, deletion tokens, and admin dashboard tools can be tested locally.

- Default local admin email: `admin@bornrare.local` (or `ADMIN_EMAIL` env var)
- Default local admin password: `bornrare-local-admin` (or `LOCAL_ADMIN_PASSWORD` env var)
- **Never** rely on local dev mode in production; configure Supabase Authentication and PostgreSQL for production deployments.

---

## Supabase Configuration Guide

1. Create a free Supabase project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase project and execute `supabase/migrations/001_initial_schema.sql`.
3. In **Project Settings → API**, copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Create an administrator user in **Authentication → Users** (disable public signups in Auth settings).
5. Insert that user's `auth.users.id` into `public.admin_profiles`:
   ```sql
   INSERT INTO public.admin_profiles (auth_user_id, email, role)
   VALUES ('<AUTH_USER_UUID>', 'admin@yourdomain.com', 'super_admin');
   ```
6. Set `ADMIN_EMAIL` in `.env.local` / Vercel environment variables.

---

## Google Sheets Integration Guide

1. Open [Google Cloud Console](https://console.cloud.google.com/) and enable the **Google Sheets API**.
2. Create a **Service Account** and generate a JSON key.
3. Create a private Google Spreadsheet named **`BornRare User Analytics`** with a tab named **`User Submissions`**.
4. Share the spreadsheet as **Editor** with the service account's `client_email`.
5. Copy the Spreadsheet ID from the URL (`https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`).
6. Set environment variables:
   - `GOOGLE_SHEETS_SPREADSHEET_ID=<SPREADSHEET_ID>`
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL=<service-account@project.iam.gserviceaccount.com>`
   - `GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"`
   - `GOOGLE_SHEETS_TAB_NAME=User Submissions`

Columns A–W are initialized automatically on first sync, with **Name (Col C)**, **Date of Birth (Col D)**, **Country (Col E)**, and **Country Code (Col F)** stored in separate columns and protected against formula injection.

---

## Cloudflare Turnstile Setup (Optional)

1. Create a Turnstile widget in your Cloudflare Dashboard.
2. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
3. When unset in local dev, Turnstile verification passes safely; when `TURNSTILE_SECRET_KEY` is set, `/api/analyze` verifies tokens against `https://challenges.cloudflare.com/turnstile/v0/siteverify`.

---

## Vercel Deployment Guide

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add all environment variables from `.env.example` (setting `NEXT_PUBLIC_APP_URL` to your production HTTPS URL and omitting `LOCAL_DEV_MODE`).
4. Deploy. `vercel.json` configures the build and a 15-minute cron job (`/api/admin/sheets/retry`, secured with `CRON_SECRET`) to retry any failed Google Sheets sync jobs.

---

## Dataset Sources & Methodology

- **US Social Security Administration Daily Births (2000–2014)**: 62,187,024 observed births (`datasets/raw/US_births_2000-2014_SSA.csv`, FiveThirtyEight CC BY 4.0 compilation).
- **US CDC / NCHS Daily Births (1994–2003)**: 39,722,137 observed births (`datasets/raw/US_births_1994-2003_CDC_NCHS.csv`, FiveThirtyEight CC BY 4.0 compilation).
- **Combined US Reference (1994–2014)**: 85,712,738 non-overlapping daily births (`1994–1999` CDC/NCHS + `2000–2014` SSA).

Detailed formulas are documented on `/methodology` and `/data-sources`.

---

## Testing & Verification Commands

```bash
npm run datasets:validate
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```
