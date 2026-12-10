# A-list Admission Consultation Portal

A full-stack student progress and admissions consulting web application built for **~20 students (plus parents)**, separated into `frontend/` and `backend/` folders and designed to run completely on the **Supabase Free** and **Vercel Free** plans.

---

## Folder Structure

```text
Alist system/
├── backend/       # Node.js + Express + TypeScript API (Vercel Serverless) + Supabase SQL
│   ├── api/       # Vercel serverless entry point
│   ├── src/       # Express routes, JWT auth, field-level permissions, storage & backup logic
│   └── supabase/  # schema.sql, rls.sql, storage.sql, seed.sql (optional demo data)
└── frontend/      # React + Vite + TypeScript + Tailwind CSS v4 SPA (Vercel Static)
    └── src/       # Views, Programme A/B/C panels, Modals, Supabase Auth & API client
```

---

## Role & Privacy Summary

- **Administrator (Single Admin — You):** Full access to Home, Students Overview, Dashboard, Monthly Progress, Cohort Results, 30-Day Deleted Bin, Settings (creating/managing Student & Parent accounts), and CSV/JSON Backups.
- **Student / Parent (`Viewer`):** Can view only their own / child's profile (read-only), generate their own Monthly Progress PDF, and view **server-anonymised Cohort Results**.
- **Student / Parent (`Editor`):** Same as Viewer, plus can edit their own **School Grades**, **Standardised Exam Scores** (with private PDF/image report uploads), **Portfolio Activities** (with private photo uploads), and **Plan A / B / C targets**.
- **Hidden & Admin-Only Data:** **Advisor Notes** and **Care Status** (`On Plan` / `Watchlist` / `Urgent Care`) are stripped on the backend and never shown to Students or Parents. **Applications & Admission Outcomes**, **Consultation Logs**, and **Monthly Summaries** are Admin-only to edit.

---

## Step 1: Set Up Supabase (Free Plan)

1. Go to [Supabase](https://supabase.com) and create a new free project.
2. Open **SQL Editor** and run these scripts from `backend/supabase/` **in order**:
   1. `backend/supabase/schema.sql` — creates `students`, `user_profiles`, and `announcements` tables.
   2. `backend/supabase/rls.sql` — enables Row-Level Security so browser clients cannot bypass the backend API.
   3. `backend/supabase/storage.sql` — creates the private `student-files` bucket (10 MB per file, PDF & images).
   4. *(Optional)* `backend/supabase/seed.sql` — inserts the 5 demo students and 2 welcome announcements for testing. Skip this if you want a blank database.
3. **Disable public sign-ups:**
   - Go to **Authentication → Sign In / Providers → Email** and turn **OFF** *Allow new users to sign up* (students and parents should only be created by you in Settings).
4. **Create your Admin account:**
   - Go to **Authentication → Users → Add user → Create new user**.
   - Enter your Admin email & password and check **Auto Confirm User**.
   - Copy your new user's **User UID** (`uuid`) and run this SQL in the SQL Editor (replacing the placeholders):

```sql
insert into public.user_profiles (id, email, display_name, role, account_type, linked_student_id)
values (
  'PASTE-YOUR-ADMIN-USER-UUID-HERE',
  'your-admin-email@example.com',
  'Lead Advisor',
  'admin',
  'admin',
  null
);
```

5. Copy your API keys from **Project Settings → API**:
   - `Project URL`
   - `anon` `public` key
   - `service_role` `secret` key *(keep this strictly inside `backend/` — NEVER put it in `frontend/`!)*

---

## Step 2: Run Locally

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

Open `http://localhost:5173` and sign in with your Admin email & password.

---

## Step 3: Deploy to Vercel (Free Plan)

Push this repository to a **private GitHub repository**, then create **two Vercel projects** pointing to the same repo:

### Vercel Project #1 — Backend API
1. In Vercel, click **Add New → Project** and select your GitHub repo.
2. Set **Root Directory** to `backend`.
3. Add Environment Variables:
   - `SUPABASE_URL` = your Supabase Project URL
   - `SUPABASE_ANON_KEY` = your Supabase anon public key
   - `SUPABASE_SERVICE_ROLE_KEY` = your Supabase service_role secret key
   - `SUPABASE_STORAGE_BUCKET` = `student-files`
   - `FRONTEND_URL` = `http://localhost:5173` *(you will update this to your live frontend URL right after deploying Project #2)*
4. Click **Deploy** and copy your live backend URL (e.g. `https://alist-backend.vercel.app`).
5. Verify by visiting `https://alist-backend.vercel.app/api/health` — it should return `{"ok": true, ...}`.

### Vercel Project #2 — Frontend Website
1. In Vercel, click **Add New → Project** and select the **same** GitHub repo.
2. Set **Root Directory** to `frontend` (Framework Preset: **Vite**).
3. Add Environment Variables:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key
   - `VITE_API_BASE_URL` = your deployed backend URL (e.g. `https://alist-backend.vercel.app`, with **no** trailing slash)
4. Click **Deploy** and copy your live website URL (e.g. `https://alist-portal.vercel.app`).
5. Go back to **Vercel Project #1 (Backend) → Settings → Environment Variables**, update `FRONTEND_URL` to `https://alist-portal.vercel.app` (or `https://alist-portal.vercel.app,http://localhost:5173`), and **Redeploy** the backend so CORS allows your live frontend.

---

## Step 4: Giving Access to Your ~20 Students & Parents

1. Sign in as Admin on your live website.
2. Add each student in **Students Overview → + Add Student**.
3. Open **Settings → Student & Parent Access Roles**:
   - Choose `Student` or `Parent`, select the linked student, pick `Viewer (Read-Only)` or `Editor`, enter their email & initial password, and click **+ Create Portal Account**.
   - Share their email, initial password, and your website URL with them.
   - You can switch anyone between `Viewer` and `Editor`, reset their password, or remove their access at any time from Settings.

---

## Free-Tier Maintenance Tip

Supabase's free tier pauses projects after **7 days of zero activity**. If nobody logs in for a week, simply resume the project in the Supabase Dashboard (1 click), or set up a free weekly ping (e.g. via [cron-job.org](https://cron-job.org)) to hit `GET https://your-backend.vercel.app/api/health` every 5 days so it stays awake automatically.

---

## Automatic Deployments (GitHub → Vercel & Supabase)

Pushing to `main` automatically syncs all three layers:

1. **Vercel Backend (`alist-admission-backend`)** — builds and deploys `backend/` automatically.
2. **Vercel Frontend (`alist-admission-frontend`)** — builds and deploys `frontend/` automatically.
3. **Supabase Production (`supabase/`)** — applies any new timestamped SQL migrations added under `supabase/migrations/` automatically.

To deploy future code or database changes:

```bash
git add .
git commit -m "Describe your change"
git push
```
