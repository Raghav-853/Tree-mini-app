# Tree Discussion SPA

Single-page app demonstrating a numerical discussion tree with replies. Backend (Node+TS+Express+MongoDB Atlas) + Frontend (React+Vite+TS). Docker Compose orchestrates app services (no DB container). Auth via JWT. Division-by-zero guarded. Replies visible to all; posting requires login.

## Live URLs

- Frontend: https://tree-mini-app.vercel.app/
- API health: https://tree-mini-app.onrender.com/health

## Tech Stack

- Backend: Node.js, TypeScript, Express, Mongoose, Zod, JWT, Helmet, CORS, express-rate-limit
- Frontend: React, TypeScript, Vite, React Router, @tanstack/react-query
- DB: MongoDB Atlas (free tier)
- Container: Docker, Docker Compose (web + api only)
- Tests: Jest + Supertest + mongodb-memory-server (backend), Vitest + Testing Library (frontend)

## Quick Start (Local)

1. Env (repo root `.env`):

```
MONGODB_URI=YOUR_ATLAS_URI
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
CORS_ORIGIN=http://localhost:5173
VITE_API_BASE_URL=http://localhost:8080
```

2. Run with Docker Compose:

```
docker compose up --build
```

- Frontend: http://localhost:5173
- API: http://localhost:8080/health

## Tests

- Backend:

```
cd Backend
npm run test      # unit/integration
npm run test:cov  # coverage
```

Latest run summary:

- Suites: 2 passed
- Lines coverage: ~67.7%

- Frontend:

```
cd Frontend
npm run test
npm run test:cov
```

Latest run summary:

- Suites: 2 passed
- Lines coverage: ~27.4% (focused on components; routes and entry left untested)

## Deployment (free)

- API: Render (Docker Web Service). Set env: `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN` (frontend URL). Port: 8080. Health: `/health`.
- Frontend: Vercel (Vite). Set env: `VITE_API_BASE_URL` to the Render API URL. Build: `npm ci && npm run build`, output: `dist`.

## Features

- Auth: register/login (username 3–32, password ≥6), JWT stored client-side
- Tree: create root, reply with add/sub/mul/div; division by 0 prevented
- UI: indented cards for hierarchy; reply toggle; login prompt when unauthenticated
- API: `/api/auth/register`, `/api/auth/login`, `/api/tree` (list roots), `/api/tree/:rootId` (subtree), `/api/tree/:parentId/reply`

## Notes

- This Compose setup intentionally excludes a DB container; Atlas is used in all environments.
- For production domains, rebuild the frontend with the final `VITE_API_BASE_URL` and set strict `CORS_ORIGIN` on the API.
