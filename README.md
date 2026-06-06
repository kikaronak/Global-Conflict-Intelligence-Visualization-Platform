# Global Conflict Intelligence Platform

Next.js dashboard for visualizing conflict events on an interactive 3D globe, with analytics, multi-language support, and a secured admin panel.

## Features

- 3D globe with severity-colored events, heatmap mode, attack arcs, country labels, and image-rich hover tooltips
- Timeline filtering, search, conflict filters, and GERI risk index
- Weapons, countries, comparison, news, and airspace simulation views
- Admin CRUD with CSV import, Supabase Storage image upload, and JWT session auth

## Local development

```bash
npm install
cp .env.example .env.local
# Set ADMIN_PASSWORD in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ADMIN_PASSWORD` | Yes (admin) | Server-side admin login password |
| `ADMIN_SESSION_SECRET` | Recommended | JWT signing secret (defaults to ADMIN_PASSWORD in dev) |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Public anon key for reads |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Server-only key for admin writes & storage |

Without Supabase, data persists in the browser via `localStorage`.

## Supabase setup

1. Run `supabase_schema.sql` in the Supabase SQL editor.
2. Create the `event-media` storage bucket (included in schema).
3. Add env vars to `.env.local` and Vercel.

## Deploy on Vercel

1. Import the repository.
2. Add all environment variables from `.env.example`.
3. Deploy — build command: `npm run build`.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run lint` — ESLint
