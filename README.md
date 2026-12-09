# GSM Hub

Mobile services and digital goods: service listings, a digital inventory, and an IMEI service where customers submit requests and admins process them.

**Stack:** React (Vite), Tailwind CSS, TanStack Query, React Router, React Hook Form, Zod · Node.js, Express, Zod · PostgreSQL on Neon (raw SQL with `pg`).

## Folders

| Folder | Purpose |
|---|---|
| `frontend/` | React app (Vite) |
| `backend/` | Express API, migrations, seed script, tests |
| `docs/api-contract.md` | Single source of truth for the API |

## Setup (about 15 minutes)

You need Node.js 20 or newer and a Neon account with a dev branch.

1. Install dependencies:

   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Backend environment:

   ```bash
   cd ../backend
   cp .env.example .env
   ```

   Edit `.env`: paste the Neon dev connection string into `DATABASE_URL`, run `openssl rand -hex 32` and paste the output into `JWT_ACCESS_SECRET`, and set `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

3. Create the tables and test data:

   ```bash
   npm run migrate
   npm run seed
   ```

4. Start both servers in two terminals:

   ```bash
   # terminal 1
   cd backend && npm run dev

   # terminal 2
   cd frontend && npm run dev
   ```

5. Open http://localhost:5173.

## Scripts

| Where | Command | What it does |
|---|---|---|
| backend | `npm run dev` | Starts the API on port 4000 and restarts on changes |
| backend | `npm run migrate` | Applies new `migrations/*.sql` files, each in a transaction |
| backend | `npm run seed` | Creates the admin user and sample data (safe to run twice) |
| backend | `npm test` | Unit and API tests. Integration tests run when `TEST_DATABASE_URL` is set |
| frontend | `npm run dev` | Starts the React app with `/api` proxied to the backend |
| frontend | `npm test` | Component tests |
| frontend | `npm run build` | Production build into `dist/` |

## Rules for changing the database

- Never edit a migration that has already run. Add a new file, for example `backend/migrations/006_add_something.sql`.
- Never commit `.env`.

## Deployment (summary)

- **Neon:** create a production branch, then run `DATABASE_URL=<prod> npm run migrate` from your machine.
- **Backend (Render or Railway):** root directory `backend`, build `npm install`, start `npm start`. Set `DATABASE_URL`, `JWT_ACCESS_SECRET` (32+ characters), `CLIENT_URL` (your Vercel URL), `NODE_ENV=production`.
- **Frontend (Vercel):** root directory `frontend`. In `frontend/vercel.json`, replace `YOUR-BACKEND-URL` with your backend's address.

## Status

MVP in progress. Not yet run against a live Neon database. See the open questions in the handover notes.
