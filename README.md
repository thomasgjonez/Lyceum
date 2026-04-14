# AI Tutoring App MVP

Monorepo for a local AI tutoring app with a React frontend, Express backend, shared contracts, persistent local storage, protected routes, session history, tutor orchestration, and a provider abstraction for future LLM expansion.

## Delivered Product Scope

The repo now covers the practical MVP cut from `PROJECT_PLAN.md`:

- Shared contracts across frontend and backend
- Protected auth flow with signup, login, logout, and `/api/auth/me`
- Multi-step onboarding with goals, skill level, learning style, subject focus, and pacing preference
- Profile hydration and ownership checks
- Session creation, retrieval, history loading, optimistic chat, and retry handling
- Structured tutor routing with decision policy, rationale, confidence, and tutor attribution
- Memory writes and dashboard progress signals
- File-backed repository persistence so data survives restarts
- Health and readiness endpoints
- Request logging and centralized error handling
- Backend unit tests, backend API integration test, and frontend render tests

## Stack

- Frontend: React, TypeScript, Vite, React Router
- Backend: Node.js, Express, TypeScript
- Shared contracts: TypeScript types in `shared/`
- Persistence: local JSON-backed repository in `backend/data/store.json`
- LLM abstraction: provider adapters with `mock` and `openai` support paths

## Setup

1. Install dependencies from the repo root:

```bash
npm install
```

2. Copy the example environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Start both apps in development:

```bash
npm run dev
```

4. Open the frontend at `http://localhost:5173`, create an account, complete onboarding, then use the dashboard and chat tabs.

## Scripts

```bash
npm run dev
npm run build
npm run test
npm run lint
npm run start
```

## Default Local URLs

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Health: `http://localhost:4000/health`
- Readiness: `http://localhost:4000/ready`

## Environment

Backend variables:

- `PORT`
- `CORS_ORIGIN`
- `DEFAULT_LLM_PROVIDER`
- `AUTH_TOKEN_SECRET`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `REQUEST_TIMEOUT_MS`
- `DATA_STORE_FILE`

Frontend variables:

- `VITE_API_BASE_URL`

## Local Development Conventions

- API responses use shared success and error envelopes from `shared/src/api.ts`.
- The frontend stores the auth token plus active student and session IDs in local storage.
- Protected backend routes require `Authorization: Bearer <token>`.
- Tutor routing uses profile data, recent messages, and recent memory to choose a tutor policy.
- To use real OpenAI responses locally, set `DEFAULT_LLM_PROVIDER=openai`, add `OPENAI_API_KEY`, and use `OPENAI_MODEL=gpt-5-nano`.

## Persistence Notes

- The current persistence layer is a file-backed repository for local MVP work.
- Data is seeded automatically if `backend/data/store.json` does not exist.
- `DATA_STORE_FILE` can point tests or alternate environments at a separate JSON store.
- The repository boundary is in place so PostgreSQL or MongoDB can replace the JSON store later without rewriting controllers or frontend contracts.

## Production Readiness Notes

- Set a strong `AUTH_TOKEN_SECRET` outside local development.
- Restrict `CORS_ORIGIN` to the frontend deployment origin.
- If you enable the OpenAI provider, configure `OPENAI_API_KEY` and `OPENAI_MODEL` such as `gpt-5-nano`.
- Rate limiting is not yet enforced in middleware, so add it before internet exposure.
- The frontend can be built with `npm run build --workspace frontend` and hosted as static files.
- The backend can be deployed separately as a Node service with the same API contract.
