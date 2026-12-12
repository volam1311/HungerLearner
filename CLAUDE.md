# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All frontend commands run from `client/`:

```bash
npm install
npm run dev        # Vite dev server, http://localhost:5173
npm run build      # tsc -b type-check + production build (the only check; there are no tests yet)
npm run lint       # oxlint
```

Supabase CLI (v3), run from the repo root; the project is already linked:

```bash
supabase migration new <name>      # new SQL file in supabase/migrations/
supabase db push --remote          # apply to the hosted project (without --remote it targets a local Docker stack)
supabase gen types typescript --remote --schema public > client/src/lib/database.types.ts
```

Regenerate `database.types.ts` after every schema change. Never hand-edit it.

## Tech stack

- **Frontend:** React 19 + Vite + TypeScript + React Router, in `client/`, deployed on Vercel (Root Directory `client`). `client/vercel.json` rewrites every path to `index.html` so client-side routes work on refresh. Styling is plain CSS: design tokens and shared classes live in `client/src/index.css`.
- **Backend / database:** Supabase (Postgres, Auth, Row Level Security). The frontend talks to it directly through `@supabase/supabase-js`. There is no separate server.
- Only the Supabase URL and the publishable (anon) key may go in frontend code or `VITE_*` env vars. The `service_role` / secret key must never reach `client/`.
- Env vars live in `client/.env.local` (gitignored; template in `client/.env.example`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_ADMIN_PATH`. Vite reads env files from `client/`, not the repo root. The same variables must be set in Vercel.
- `client/src/lib/supabase.ts` is the single Supabase client and exports the row types (`Course`, `StudySubject`, `Project`), which are derived from the generated `database.types.ts`.

## What is being built

A personal learning site for the author, Lam, a computing and engineering student. Its purpose is described in `docs/idea.md`.

Public pages:
- **Home**: introduces the author. It has a hero section ("Learn computing, by working it out."), a short bio, a "Browse courses" call to action, and a scrolling strip of tools.
- **Courses**: courses the author made with AI, shown as cards (number, topic, status badge, title, description, stats, "Open course ↗"). **Each course lives on its own external site**, so cards link out.
- **Study**: university subjects, grouped by year and semester.
- **Projects**: things the author built, with GitHub and YouTube demo links.
- The mockup nav also shows Practice. It's left out until `docs/` describes it.

**Admin page** ("Manage your site"): shown with an ADMIN badge, plus "View main page" and "View study page" links. It has three tabs (Courses, Study, Projects), each showing a count. Each tab has an "Add a …" form on the left and a list of current entries on the right, with Edit and Remove buttons. This page is the main way content gets into the database. Only the author should be able to use it. The author signs in with Supabase Auth; public sign-ups are off for now, and visitors don't have accounts. Write access comes from the `public.admins` table (user IDs) through the `public.is_admin()` function, which every insert, update and delete policy calls. Never write a policy that only checks "logged in", so that visitor accounts can be added later without opening up writes. The page is served at a hard-to-guess path, `/<VITE_ADMIN_PATH>` (e.g. `/admin-xxxxxxxxxx`). The route only exists when that variable is set. Never hard-code the path, link to it from public pages, or commit its value. It ends up in the JS bundle, so it's only obscurity: RLS is the real protection. The admin code is in `client/src/admin/` and loads as a separate lazy chunk. Its forms are driven by the field definitions in `admin/config.ts`, so a new column only needs a migration, regenerated types and an entry there.

## Content model (from the admin forms)

These three entities back both the public pages and the Admin tabs:

- **Course**: title, topic, status (e.g. Live), short description, weeks, lectures, labs, projects, course site link. Courses are displayed with a two-digit number (01, 02…), so keep an explicit sort order.
- **Study subject**: year, semester (Semester 1 / 2), unit code (e.g. CAB222), subject name, area (a select, e.g. "Data & ML"), main piece of work (one line), optional project link, score out of 100 (empty while the subject is in progress, displayed as "87/100"). Listed as "2026 · Sem 2".
- **Project**: title, tag (free text, e.g. "Python · ML", shown as a pill), short description, GitHub link, demo video link (YouTube).

The schema lives in `supabase/migrations/`. The first migration creates `courses`, `study_subjects`, `projects` and `admins`. Make every schema change as a new migration (`supabase migration new <name>`, then `supabase db push --remote`; CLI v3 targets a local Docker stack unless you pass `--remote`), never only in the dashboard. In the project settings, "Grant API access to new tables automatically" is off, so a new table needs explicit `grant` lines, as well as RLS turned on and policies, before the frontend can reach it.

Placeholder copy in the mockups (`[N]`, `[STATUS]`, `[One line on …]`) is content the author still has to supply. Don't invent course details or seed data that looks real.

## Design references

`docs/` holds the mockups: `Home.png`, `Courses.png`, `Study Plan.png`, `Projects.png`, `Admin.png` (Courses tab), `Admin 2.png` (Projects tab) and `Admin 3.png` (Study tab). Match them when building UI.

The visual style:
- warm off-white background
- condensed serif display face for headings, sans-serif for body text
- small uppercase monospace labels with an orange-red accent (also used for unit codes and course numbers)
- rounded white cards and light-beige inputs
- black pill-shaped buttons, with red text for Remove

`docs/` is gitignored, so these files are local only. Don't import site assets from `docs/`.
