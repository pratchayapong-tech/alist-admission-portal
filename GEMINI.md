---
description: Persistent project memory, infrastructure map, security rules, and deployment workflow for the A-list Admission Consultation Portal.
---

# A-list Admission Consultation Portal — Project Memory

This file is automatically loaded by Gemini / Antigravity at the start of every chat in this workspace so project context never needs to be repeated.

---

## 1. Project Summary

- **Name:** A-list Admission Consultation Portal
- **Purpose:** Student progress & TCAS admissions consulting portal for **~20 students (plus parents)**, running on **Vercel Free (Hobby)** + **Supabase Free**.
- **Sole Administrator:** `PGak` (`pratchayapong@gmail.com`)
- **Workspace Path:** `/Users/pratchayapongyasri/Documents/Alist system`

---

## 2. Live Infrastructure & Connected Services (No Secrets Here)

| Service | Resource / Name | Identifier / URL | Notes |
| --- | --- | --- | --- |
| **GitHub** | Private repo (`main` branch) | `https://github.com/pratchayapong-tech/alist-admission-portal` | Remote `origin`; macOS `osxkeychain` stores push auth |
| **Vercel Team** | `Alist` | slug: `alist2` · ID: `team_PvX1PnmPXSCafVbJD0xx3JO3` | Hobby (Free) plan |
| **Vercel Backend** | `alist-admission-backend` | ID: `prj_S4DxnAHDBIQ25pUSIGLC4g4Fc6nc` · `https://alist-admission-backend.vercel.app` | Root Directory: `backend` · Health: `/api/health` |
| **Vercel Frontend** | `alist-admission-frontend` | ID: `prj_jNu4jVE0vuB2tHxxkp5nYx2Cjx9e` · `https://alist-admission-frontend.vercel.app` | Root Directory: `frontend` · Framework: Vite |
| **Supabase** | `pratchayapong-tech's Project` | Ref: `bjchezwrhlxffmwjasqm` · `https://bjchezwrhlxffmwjasqm.supabase.co` | Region: `ap-southeast-2` · Postgres 17 · Free plan |

### Auto-Deploy Pipeline (Connected & Verified)
Every `git push origin main` automatically triggers:
1. **Vercel Backend** build & production deploy from `backend/`
2. **Vercel Frontend** build & production deploy from `frontend/`
3. **Supabase GitHub Integration** (`Working directory: .`, **Deploy to production** enabled) applying any new files in `supabase/migrations/`

---

## 3. Repository Architecture

```text
Alist system/
├── GEMINI.md                     # This persistent agent memory / rules file
├── README.md                     # Human documentation & setup guide
├── .gitignore                    # Ignores .DS_Store, node_modules, dist, .env*, .vercel
├── supabase/
│   ├── config.toml               # Supabase project_id & Postgres 17 config
│   └── migrations/               # SOURCE OF TRUTH for production DB migrations
│       ├── 20261209000000_initial_schema.sql
│       └── 20261210065500_grant_service_role_privileges.sql
├── backend/                      # Express 4 + TypeScript + Zod + @supabase/supabase-js (Node 22)
│   ├── api/index.ts              # Vercel serverless entry point
│   ├── vercel.json               # Runs tsc --noEmit and rewrites /* -> /api
│   ├── src/
│   │   ├── app.ts                # CORS, public (/api/health, /api/auth), JWT-protected routes
│   │   ├── config/               # env.ts, supabase.ts (supabaseAdmin + supabaseAuth)
│   │   ├── middleware/           # auth.ts (JWT verify + sole Admin auto-provision), requireAdmin.ts
│   │   ├── routes/               # health, auth, me, students, announcements, results, users, storage, backups
│   │   └── utils/                # permissions.ts, mappers.ts, binCleanup.ts
│   └── supabase/                 # Original reference SQL scripts (schema, rls, storage, seed)
└── frontend/                     # React 19 + Vite 6 + TypeScript + Tailwind CSS v4 SPA
    ├── vercel.json               # SPA fallback rewrite /* -> /index.html
    └── src/
        ├── lib/                  # api.ts, supabase.ts, constants.ts
        ├── types/                # Shared frontend TS types
        ├── utils/                # progress.ts, dates.ts
        └── components/           # auth/, common/, modals/, programmes/, views/
```

---

## 4. Auth, Roles & Privacy Invariants

- **Sole Admin (`PGak` / `pratchayapong@gmail.com`):**
  - Created in Supabase Auth (`auth.users`) with Auto Confirm User.
  - On first sign-in, `backend/src/middleware/auth.ts` auto-provisions the single `role='admin'`, `account_type='admin'` row in `public.user_profiles` when `authEmail === env.adminEmail`.
  - Public Student Sign Up (`POST /api/auth/register`) explicitly blocks `ADMIN_EMAIL`.
- **Students & Parents:**
  - Students can self-register via **Student Sign Up** (`POST /api/auth/register`), which creates a pre-confirmed Auth user, a `students` row, and a linked `user_profiles` row hardcoded to `role='editor'`, `account_type='student'`.
  - Admin can also create/manage Student and Parent accounts (`viewer` or `editor`) in **Settings**.
- **Strict Privacy Rules (NEVER break these):**
  - All app data reads/writes go through the Express backend (`supabaseAdmin` using `SUPABASE_SERVICE_ROLE_KEY`), NEVER directly from the browser via PostgREST.
  - **Advisor Notes (`notes`)** and **Care Status (`status`)** must stay stripped on the backend for Students and Parents (`backend/src/utils/permissions.ts`).
  - **Cohort Results** (`/api/results`) must remain server-anonymised for non-admin users.
  - **Applications & Admission Outcomes**, **Consultation Logs**, and **Monthly Summaries** are Admin-only to edit.
  - **Private Storage Bucket:** `student-files` (private, 10 MB limit, PDF & images); all uploads/downloads use short-lived signed URLs from `/api/storage`.

---

## 5. Database & Supabase Rules (CRITICAL)

1. **Always use new migration files:** Add new schema changes as timestamped files in `supabase/migrations/YYYYMMDDHHMMSS_short_name.sql`. Never edit migrations that have already been applied to production.
2. **Explicit `service_role` grants required:** This Supabase project uses secure-by-default Data API permissions — newly created tables do **not** automatically grant `SELECT/INSERT/UPDATE/DELETE` to `service_role`. For every new table:
   - Enable RLS (`alter table public.<name> enable row level security;`).
   - Grant `select, insert, update, delete on table public.<name> to service_role;`.
   - Keep `anon` and `authenticated` blocked on private tables (only `public.user_profiles` grants `SELECT` to `authenticated`, guarded by RLS `(select auth.uid()) = id`).
3. **Never commit secrets:** Keep `.env` files untracked. Production secrets live only in Vercel Project Settings → Environment Variables.

### Required Environment Variables (Names Only)
- **Vercel Backend (`alist-admission-backend`):** `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (Secret), `SUPABASE_STORAGE_BUCKET` (`student-files`), `ADMIN_EMAIL` (`pratchayapong@gmail.com`), `ADMIN_DISPLAY_NAME` (`PGak`), `FRONTEND_URL` (`https://alist-admission-frontend.vercel.app,https://alist-admission-frontend-alist2.vercel.app,http://localhost:5173`).
- **Vercel Frontend (`alist-admission-frontend`):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL` (`https://alist-admission-backend-alist2.vercel.app` or `https://alist-admission-backend.vercel.app`, no trailing slash).

---

## 6. Local Machine & Verification Notes

- `node`, `npm`, `gh`, `vercel`, and `supabase` CLIs are not installed in the default local shell `PATH`; TypeScript checks (`tsc --noEmit`) run on Vercel during build. Double-check TypeScript types carefully before pushing.
- **Deploy workflow:** Commit changes on `main` and run `git push origin main`.
- **Post-deploy verification:**
  - Backend health: `GET https://alist-admission-backend.vercel.app/api/health` → must return `200` with `{"ok":true,...}`.
  - Frontend live: `https://alist-admission-frontend.vercel.app` → must return `200`.
  - Database migrations: verify via Supabase MCP `list_migrations` (`project_id: "bjchezwrhlxffmwjasqm"`).
