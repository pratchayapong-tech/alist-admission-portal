# A-list Admission Consultation Portal

A full-stack student progress and TCAS admissions consulting web application built for **~20 students (plus parents)**, separated into `frontend/`, `backend/`, and `supabase/` folders and running completely on the **Vercel Free (Hobby)** and **Supabase Free** plans.

---

## Live Links & Connected Stack

| Layer | Service | URL / Location |
| --- | --- | --- |
| **Source Code** | GitHub (Private) | https://github.com/pratchayapong-tech/alist-admission-portal (`main`) |
| **Frontend Website** | Vercel (`alist-admission-frontend`) | https://alist-admission-frontend.vercel.app |
| **Backend API** | Vercel (`alist-admission-backend`) | https://alist-admission-backend.vercel.app ([Health Check](https://alist-admission-backend.vercel.app/api/health)) |
| **Database, Auth & Storage** | Supabase (`bjchezwrhlxffmwjasqm`, `ap-southeast-2`) | https://supabase.com/dashboard/project/bjchezwrhlxffmwjasqm |

---

## Folder Structure

```text
Alist system/
├── GEMINI.md      # Persistent project memory & rules for Gemini / Antigravity
├── README.md      # Project documentation (this file)
├── supabase/      # Supabase config.toml + versioned SQL migrations (auto-deployed on push)
│   ├── config.toml
│   └── migrations/
├── backend/       # Node.js 22 + Express + TypeScript API (Vercel Serverless)
│   ├── api/       # Vercel serverless entry point
│   ├── src/       # Express routes, JWT auth, field-level permissions, storage & backup logic
│   └── supabase/  # Original reference SQL scripts (schema.sql, rls.sql, storage.sql, seed.sql)
└── frontend/      # React 19 + Vite 6 + TypeScript + Tailwind CSS v4 SPA (Vercel Static)
    └── src/       # Views, Programme A/B/C panels, Modals, Supabase Auth & API client
```

---

## Role & Privacy Summary

- **Administrator (Sole Admin — `PGak` / `pratchayapong@gmail.com`):** Full access to Home, Students Overview, Dashboard, Monthly Progress, Cohort Results, 30-Day Deleted Bin, Settings (managing Student & Parent accounts), and CSV/JSON Backups.
- **Student / Parent (`Viewer`):** Can view only their own / child's profile (read-only), generate their own Monthly Progress PDF, and view **server-anonymised Cohort Results**.
- **Student / Parent (`Editor`):** Same as Viewer, plus can edit their own **School Grades**, **Standardised Exam Scores** (with private PDF/image uploads), **Portfolio Activities** (with private photo uploads), and **Plan A / B / C targets**.
- **Student Self-Registration:** New students can register directly on the login page via **Student Sign Up**, which creates a pre-confirmed Supabase Auth account, a linked student profile, and an `editor` role automatically (your Admin email is reserved and blocked from student registration).
- **Hidden & Admin-Only Data:** **Advisor Notes** and **Care Status** (`On Plan` / `Watchlist` / `Urgent Care`) are stripped on the backend and never sent to Students or Parents. **Applications & Admission Outcomes**, **Consultation Logs**, and **Monthly Summaries** are Admin-only to edit.

---

## Admin First-Time Access

You do **not** sign up through the website's Student Sign Up tab, and you do **not** need to run SQL manually:

1. Open Supabase Auth Users: https://supabase.com/dashboard/project/bjchezwrhlxffmwjasqm/auth/users
2. Click **Add user → Create new user**:
   - **Email:** `pratchayapong@gmail.com` *(matches `ADMIN_EMAIL`)*
   - **Password:** choose your Admin password
   - Check **Auto Confirm User** and click **Create user**
3. Visit https://alist-admission-frontend.vercel.app and log in on the **Sign In** tab.
   - On your first sign-in, `backend/src/middleware/auth.ts` automatically provisions your sole `admin` profile (`PGak`) in `public.user_profiles`.

---

## Automatic Deployments (GitHub → Vercel & Supabase)

This repository is connected to both **Vercel** and **Supabase**. Any push to `main` automatically deploys across the entire stack:

1. **Vercel Backend (`alist-admission-backend`):** Builds `backend/` (`tsc --noEmit`) and deploys the serverless API.
2. **Vercel Frontend (`alist-admission-frontend`):** Builds `frontend/` (`tsc --noEmit && vite build`) and deploys the web app.
3. **Supabase Production (`bjchezwrhlxffmwjasqm`):** Applies any new timestamped SQL migration files added under `supabase/migrations/`.

### Day-to-Day Update Commands

```bash
git add .
git commit -m "Describe your change"
git push
```

### Making Database Schema Changes

1. Create a new timestamped SQL file under `supabase/migrations/` (for example `supabase/migrations/20261215120000_add_notes_field.sql`). Never edit migrations that have already been applied.
2. For any **new table**, always enable RLS and explicitly grant `service_role` access (Supabase's secure-by-default Data API does not grant table privileges automatically):
   ```sql
   alter table public.your_table enable row level security;
   grant select, insert, update, delete on table public.your_table to service_role;
   ```
3. Commit and `git push` to `main` — Supabase will apply the migration automatically.

---

## Environment Variables Reference

Never commit `.env` files or secret keys to Git. Configure them in Vercel Project Settings → Environment Variables (or local `.env` files for local development).

### Backend (`backend/` → Vercel `alist-admission-backend`)
| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase Project URL (`https://bjchezwrhlxffmwjasqm.supabase.co`) |
| `SUPABASE_ANON_KEY` | Supabase anon / publishable key (used to verify user JWTs) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret / `service_role` key (**backend only — never in frontend**) |
| `SUPABASE_STORAGE_BUCKET` | Private storage bucket name (`student-files`) |
| `ADMIN_EMAIL` | Sole Admin email (`pratchayapong@gmail.com`) |
| `ADMIN_DISPLAY_NAME` | Admin display name (`PGak`) |
| `FRONTEND_URL` | Comma-separated allowed CORS origins (live frontend URLs + `http://localhost:5173`) |

### Frontend (`frontend/` → Vercel `alist-admission-frontend`)
| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon / publishable key |
| `VITE_API_BASE_URL` | Live backend API URL (no trailing slash) |

---

## Local Development

### Backend (`http://localhost:4000`)
```bash
cd backend
cp .env.example .env
# Fill in SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```

### Frontend (`http://localhost:5173`)
```bash
cd frontend
cp .env.example .env
# Fill in VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_BASE_URL=http://localhost:4000
npm install
npm run dev
```

---

## Giving Access to Students & Parents

- **Students:** Can create their own `Editor` account directly via **Student Sign Up** on the login page, or you can create their account in **Settings → Student & Parent Access Roles**.
- **Parents:** Create their account in **Settings → Student & Parent Access Roles**, select the linked student, choose `Viewer (Read-Only)` or `Editor`, and share their login details and the portal URL.

---

## Free-Tier Maintenance Tip

Supabase's free tier pauses projects after **7 days of zero activity**. If nobody logs in for a week, resume the project in the Supabase Dashboard (1 click), or set up a free ping (e.g. via [cron-job.org](https://cron-job.org)) to hit `GET https://alist-admission-backend.vercel.app/api/health` every 5 days so it stays awake automatically.
