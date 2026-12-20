# QuickCourt

QuickCourt is a sports facility booking and solo-matchmaking platform for
cricket, football, pickleball, badminton, and kabaddi.

Players can discover approved venues, book courts, join open matches, and
track split-pay shares. Facility owners can manage venues, courts, blocked
slots, bookings, and recorded revenue. Administrators can approve facilities,
moderate reports, and manage users.

## Tech stack

- React 19 and Vite
- Express 5 API
- Local JSON persistence for the demo/development database
- Prettier and ESLint

## Requirements

- Node.js 20.19 or newer (Node.js 22 is used by Docker and Render)

## Local development

Install all three package sets from the repository root:

```bash
npm run install:all
```

Start the frontend and backend together:

```bash
npm run dev
```

- Frontend: <http://localhost:5173>
- Backend health check: <http://localhost:3001/api/health>

Vite proxies `/api` requests to the backend during development.

## Production build

```bash
npm run build
npm start
```

The Express server serves the built frontend from `frontend/dist` and the API
from `/api` on the same origin.

## Checks

```bash
npm run lint
npm run format:check
npm run build
npm run smoke
```

`npm run smoke` starts an isolated backend with a temporary copy of the demo
database, exercises authentication, authorization, bookings, matches, venue
approval, courts, reports, registration, and cleanup, then removes the
temporary data.

Use `npm run format` to apply Prettier formatting. Lockfiles and the runtime
JSON database are intentionally excluded from Prettier.

## Environment variables

Copy `.env.example` to `.env` for backend settings:

- `PORT` — backend port (default `3001`)
- `CLIENT_ORIGIN` — comma-separated browser origins allowed by CORS when the
  frontend is hosted separately
- `QUICKCOURT_DATA_FILE` — optional absolute path for the JSON data file

Copy `frontend/.env.example` to `frontend/.env` only when the API is hosted on
another origin and `VITE_API_BASE_URL` must be set.

Never commit a real `.env` file or production secrets.

## Demo accounts

The seeded database contains player, facility-owner, and administrator demo
accounts for local evaluation. Change or remove demo accounts before using
QuickCourt with real users or real payments.

Passwords are stored as scrypt hashes. Session tokens are random and only
their SHA-256 hashes are stored.

## Deployment

### Docker

```bash
docker build -t quickcourt .
docker run --rm -p 3001:3001 quickcourt
```

### Vercel (free Hobby, no card)

Import this repository in Vercel with the root directory set to `./`.
`vercel.json` already sets the install command, build command, and
`frontend/dist` output directory, so no dashboard overrides are needed.
The Express API runs as a serverless function from `api/`, and the JSON
database is copied to ephemeral `/tmp` storage on first run — data resets
when the function instance is recycled, so this is a demo deployment.

### Render

`render.yaml` defines a Node web service that installs dependencies with
lockfiles, builds the frontend, starts the Express server, and checks
`/api/health`.

The JSON database is suitable for demos and small single-instance deployments.
For a multi-instance production deployment, replace JSON persistence with a
managed database and move sessions/payments to production services.

## Project structure

```text
api/        Vercel serverless entrypoint for the Express API
frontend/   React application
backend/    Express API, routes, models, seed data, and JSON persistence
scripts/    Isolated end-to-end smoke test
```
