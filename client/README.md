# HungerLearner client

React + Vite + TypeScript frontend, backed by Supabase and deployed on Vercel (Root Directory: `client`).

```bash
cp .env.example .env.local   # fill in Supabase URL, publishable key, admin path
npm install
npm run dev                  # http://localhost:5173
npm run build                # type-check + production build
npm run lint                 # oxlint
```

Regenerate database types after a schema change (run from the repo root):

```bash
supabase gen types typescript --remote --schema public > client/src/lib/database.types.ts
```
