# AI Tutoring App MVP Scaffold

Monorepo scaffold for an AI tutoring web app with a React frontend and an Express backend. Stage 1 is now complete: the app has shared contracts, standardized API envelopes, request validation, real onboarding form state, and frontend loading and error handling for the main pages.

## Stack

- Frontend: React, TypeScript, Vite
- Backend: Node.js, Express, TypeScript
- Shared contracts: TypeScript types in `shared/`
- Architecture: Monorepo with separate `frontend/`, `backend/`, and `shared/` areas

## Features Included In The Scaffold

- Student onboarding page
- Chat page
- Dashboard page
- Shared request and response contracts used by both apps
- Standard API success and error envelopes
- Runtime request validation for onboarding and chat
- Placeholder orchestrator service and tutor agents
- Mock student profile and session storage
- Basic Express middleware, error handling, and route structure
- LLM abstraction service stub for future provider integrations

## Project Structure

- `frontend/`: React app, routing, UI components, API client, local active-profile state
- `backend/`: Express API, controllers, validation, services, agents, mock models
- `shared/`: Shared domain and API contracts consumed by both apps

## Setup

1. Install dependencies from the repo root:

```bash
npm install
```

2. Copy the example environment files if needed:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Start both apps in development:

```bash
npm run dev
```

4. Open the app and create a student profile in the `Profile` tab.

5. Use the same active student in the `Dashboard` and `Chat` tabs. The frontend stores the current student ID and session ID in local storage for local MVP development.

6. Build the monorepo:

```bash
npm run build
```

7. Start the backend production build:

```bash
npm run start
```

## Default Local URLs

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Local Development Conventions

- The backend returns a consistent envelope:
  - Success: `{ success: true, data, meta }`
  - Error: `{ success: false, error, meta }`
- Shared request and response contracts live in `shared/src/api.ts`.
- Shared domain types live in `shared/src/contracts.ts`.
- The frontend assumes one active local student at a time and stores that state in browser local storage.
- Mock in-memory backend models are still the source of truth until the persistence stage is implemented.

## Architectural Notes

- `orchestratorService` coordinates profile lookup, memory lookup, tutor selection, tutor response generation, and memory updates.
- `llmService` is intentionally provider-agnostic so OpenAI, Anthropic, local models, or other providers can be added later behind one interface.
- `models/` currently uses mock in-memory data structures so MongoDB or PostgreSQL can be introduced later without changing controller shapes.
- `shared/` is now the contract layer used by both frontend and backend for API payloads and tutoring domain types.

## Next Suggested Steps

- Add persistent repositories for student profiles, sessions, and memory
- Replace tutor stubs with real prompt orchestration and provider adapters
- Add auth flows and session management
- Add tests and structured logging
