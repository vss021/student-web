# EduAssign web app

Assignment board for students and teachers. Teachers add, edit and delete assignments and mark the work they receive; students browse assignments, submit work and see marks and feedback. React 19, Vite, TanStack Query, Tailwind. The API is in the separate `back-end` repository.

## Setup

Needs Node 22.12+ and the API running.

```bash
npm install
cp .env.example .env   # optional
npm run dev            # http://localhost:5173
```

| Script | Does |
|---|---|
| `npm run dev` / `npm run preview` | Dev server / serve the built app; both proxy `/api` |
| `npm run build` | Build to `dist/` |
| `npm run lint`, `npm test` | ESLint, Vitest |

## Environment

| Variable | Default | Meaning |
|---|---|---|
| `VITE_API_URL` | empty | API address without `/api`, fixed at build time. Empty: `/api` on this site |
| `DEV_API_TARGET` | `http://localhost:5000` | Where the dev server proxies `/api`; match the API's `PORT` |

## Deployment

The API address is no longer in the code. Choose one:

1. **Recommended:** leave `VITE_API_URL` empty and make the host rewrite `/api/*` to the API.
2. Set `VITE_API_URL` when building, and `COOKIE_SAMESITE=none` on the API.

The host must also serve `index.html` for unknown paths, or reloading `/teacher` gives a 404.

## Structure

```
src/
  app/         root component and routes (every page is loaded on demand)
  pages/       home, not found
  features/    auth, assignments (including submissions): api -> hooks -> components -> pages
  services/    session and query client
  components/  layout, route guards; ui/ holds the shared primitives
  lib/         http client, form hook, dates
tests/         the whole app rendered against a fake API
```

Colours are tokens in `src/index.css`, one set per theme. Server data lives only in TanStack Query.
