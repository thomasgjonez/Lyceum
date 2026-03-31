# AI Tutoring App MVP Scaffold

Monorepo scaffold for an AI tutoring web app with a React frontend and an Express backend. The current codebase focuses on a clean, production-style foundation: routing, service boundaries, placeholder tutor agents, shared domain concepts, and mock persistence hooks.

## Stack

- Frontend: React, TypeScript, Vite
- Backend: Node.js, Express, TypeScript
- Architecture: Monorepo with separate `frontend/` and `backend/` applications

## Features Included In The Scaffold

- Student onboarding page
- Chat page
- Dashboard page
- Placeholder orchestrator service and tutor agents
- Mock student profile and session storage
- Basic Express middleware, error handling, and route structure
- LLM abstraction service stub for future provider integrations

## Project Structure

- `frontend/`: React app, routing, UI components, API client
- `backend/`: Express API, controllers, services, agents, mock models
- `shared/`: Future cross-app contract layer and reference domain types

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

4. Build the monorepo:

```bash
npm run build
```

5. Start the backend production build:

```bash
npm run start
```

## Default Local URLs

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Architectural Notes

- `orchestratorService` coordinates profile lookup, memory lookup, tutor selection, tutor response generation, and memory updates.
- `llmService` is intentionally provider-agnostic so OpenAI, Anthropic, local models, or other providers can be added later behind one interface.
- `models/` currently uses mock in-memory data structures so MongoDB or PostgreSQL can be introduced later without changing controller shapes.
- `shared/` contains starter contracts you can promote into a true shared package once the API surface stabilizes.

## Next Suggested Steps

- Add persistent repositories for student profiles, sessions, and memory
- Replace tutor stubs with real prompt orchestration and provider adapters
- Add auth flows and session management
- Add form validation and state management on the frontend

