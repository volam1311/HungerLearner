# HungerLearner

A personal learning site. It introduces me, Lam, a computing and engineering student, and collects what I'm learning in one place:

- **Home**: who I am and what I work on.
- **Courses**: courses I've made with AI. Each one lives on its own site, and the cards link out to it.
- **Study**: my university subjects, grouped by year and semester, with the main piece of work and score for each.
- **Projects**: things I've built, with GitHub and YouTube demo links.

All of this content comes from a database and is managed from a private admin page, so updating the site doesn't need a code change.

## Tech stack

- **Frontend:** React 19, Vite, TypeScript and React Router in [`client/`](client/), styled with plain CSS.
- **Backend:** [Supabase](https://supabase.com) (Postgres, Auth and Row Level Security). The frontend talks to it directly; there is no separate server.
- **Hosting:** Vercel, with the Root Directory set to `client`.

## Project structure

```
client/                  Frontend app
  src/pages/             Public pages: Home, Courses, Study, Projects
  src/admin/             Admin page (loaded as a separate chunk)
  src/lib/supabase.ts    Supabase client and row types
  src/lib/database.types.ts  Generated from the database schema; don't edit by hand
supabase/migrations/     Database schema, as SQL migrations
```

## Running it locally

You need Node.js and a Supabase project.

1. Create `client/.env.local` from the template and fill it in:

   ```bash
   cp client/.env.example client/.env.local
   ```

   | Variable | What it is |
   | --- | --- |
   | `VITE_SUPABASE_URL` | Your project URL, from Supabase > Project Settings > API Keys |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | The **publishable** key. Never put the secret / `service_role` key here |
   | `VITE_ADMIN_PATH` | The path for the admin page, e.g. `admin-x7k2m9q4ab`. Leave it empty to turn the admin page off |

2. Install and start the dev server:

   ```bash
   cd client
   npm install
   npm run dev      # http://localhost:5173
   ```

Other commands, run from `client/`:

```bash
npm run build    # type-check and production build
npm run lint     # oxlint
```

## Database

The schema lives in [`supabase/migrations/`](supabase/migrations/). It creates three content tables (`courses`, `study_subjects`, `projects`) and an `admins` table. Anyone can read the content tables, but only users listed in `admins` can add, edit or remove rows. Row Level Security enforces this.

To apply the schema, link the [Supabase CLI](https://supabase.com/docs/guides/cli) to your project and push from the repo root:

```bash
supabase link
supabase db push --remote
```

After any schema change, add a new migration and regenerate the TypeScript types:

```bash
supabase migration new <name>
supabase db push --remote
supabase gen types typescript --remote --schema public > client/src/lib/database.types.ts
```

## Admin page

The admin page is at `/<VITE_ADMIN_PATH>`. It has Courses, Study and Projects tabs, and in each you can add, edit and remove entries.

To give yourself access:

1. In Supabase > Authentication, create a user with an email and password. Public sign-ups are off.
2. Add that user's ID to the `admins` table, for example in the SQL Editor:

   ```sql
   insert into public.admins (user_id) values ('<your-user-id>');
   ```

3. Open the admin path and sign in.

The admin path ends up in the JavaScript bundle, so it only keeps the page out of casual view. What actually protects the data is Row Level Security: writes only go through for users in `admins`.

## Deploying

Import the repo into Vercel and set the **Root Directory** to `client`. Add the same three `VITE_*` environment variables in the Vercel project settings. `client/vercel.json` sends every path to `index.html`, so routes like `/study` still work when you refresh the page.
