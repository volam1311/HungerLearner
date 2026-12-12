# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

LearnCraft has not been scaffolded yet. The repo holds a README, an empty `client/` directory, an empty `.env` at the root, the Supabase schema migration in `supabase/migrations/`, and design references in `docs/`. There are no build, lint or test commands yet. Once the tooling exists, add the real commands here; don't assume any.

## Tech stack

- **Frontend:** React, in `client/`, deployed on Vercel. Set Vercel's Root Directory to `client`.
- **Backend / database:** Supabase (Postgres, Auth, Row Level Security). The frontend talks to it directly through `@supabase/supabase-js`. There is no separate server.
- Only the Supabase URL and the publishable (anon) key may go in frontend code or `VITE_*` env vars. The `service_role` / secret key must never reach `client/`.
- If the frontend uses Vite, it reads env files from its own root (`client/`), not from the repo root, unless `envDir` is set. `.env` and `.env.local` are gitignored.

## What is being built

A personal learning site for the author, Lam, a computing and engineering student. Its purpose is described in `docs/idea.md`.

Public pages:
- **Home**: introduces the author. It has a hero section ("Learn computing, by working it out."), a short bio, a "Browse courses" call to action, and a scrolling strip of tools.
- **Courses**: courses the author made with AI, shown as cards (number, topic, status badge, title, description, stats, "Open course ↗"). **Each course lives on its own external site**, so cards link out.
- **Study**: university subjects, grouped by year and semester.
- **Projects**: things the author built, with GitHub and YouTube demo links.
- The nav also shows Practice, GitHub and "Start learning". Nothing in `docs/` describes Practice yet.

**Admin page** ("Manage your site"): shown with an ADMIN badge, plus "View main page" and "View study page" links. It has three tabs (Courses, Study, Projects), each showing a count. Each tab has an "Add a …" form on the left and a list of current entries on the right, with Edit and Remove buttons. This page is the main way content gets into the database. Only the author should be able to use it. The author signs in with Supabase Auth; public sign-ups are off for now, and visitors don't have accounts. Write access comes from the `public.admins` table (user IDs) through the `public.is_admin()` function, which every insert, update and delete policy calls. Never write a policy that only checks "logged in", so that visitor accounts can be added later without opening up writes. Hiding the route in the UI is not protection.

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

A pending `.gitignore` change adds `docs/`, so these files are local only. Don't import site assets from `docs/`.
