# AI Tutoring App Delivery Plan

This plan covers the remaining work after the initial monorepo scaffold. It is organized into practical stages so each deliverable produces a usable increment of the product.

## Stage 1: Core Product Foundation

Goal: Turn the scaffold into a functioning local MVP with stable app flows and clean contracts.

### Deliverables

- Finalize shared domain contracts between frontend and backend
- Add request and response validation for profile and chat endpoints
- Replace placeholder frontend demo state with real form state and API wiring
- Standardize API error shapes and frontend error handling
- Add basic loading, empty, and error states for Dashboard, Profile, and Chat
- Add environment configuration docs and local development conventions

### Output

- A stable local app where onboarding submits real profile data and chat uses the current backend contract
- Clean type boundaries that are ready for persistence and real LLM integrations

## Stage 2: Student Profile and Onboarding

Goal: Build a complete onboarding flow that produces a usable student profile for tutor routing.

### Deliverables

- Multi-step onboarding UI under the Profile tab
- Student profile fields for goals, skill level, learning style, subject focus, and pacing preferences
- Profile edit and review screen
- Backend profile service with clearer separation between controller, service, and model logic
- Server-side validation and normalization of onboarding data
- Profile retrieval endpoint for frontend hydration

### Output

- A complete student profile flow that can be reused by the orchestrator and tutor agents

## Stage 3: Chat Experience MVP

Goal: Make the tutoring conversation usable end to end.

### Deliverables

- Real chat composer behavior with optimistic UI and retry handling
- Session creation and retrieval flow
- Message history loading for active sessions
- Clear tutor attribution in the chat UI
- Session summary and current topic placeholder on the dashboard
- Backend session service abstraction for reading and writing conversation data

### Output

- Students can start a session, send messages, receive routed tutor responses, and revisit recent history

## Stage 4: Orchestrator and Tutor Routing

Goal: Upgrade the routing layer from placeholder heuristics to a structured orchestration system.

### Deliverables

- Formal orchestrator decision pipeline
- Tutor routing rules based on profile, recent messages, and learning objectives
- Shared prompt input schema for all tutor agents
- Structured tutor outputs with response text, rationale, and suggested next step
- Logging around tutor selection, fallback behavior, and decision confidence
- Configurable router policies for easy iteration

### Output

- A predictable orchestration layer that can decide when to use ConceptTutorAgent, SocraticTutorAgent, or PracticeCoachAgent

## Stage 5: LLM Provider Abstraction

Goal: Add real model connectivity without locking the app to one provider.

### Deliverables

- Provider adapter interface in the backend
- Initial provider implementation for one LLM vendor
- Stub-ready adapters for additional vendors
- Central prompt builder utilities
- Model config management by environment
- Provider-level timeout, retry, and error handling

### Output

- The app can call one real LLM provider while preserving a clean abstraction for adding more later

## Stage 6: Memory and Learning Context

Goal: Improve tutoring quality by introducing durable context and session memory behavior.

### Deliverables

- Memory model for short-term session context and longer-term student memory
- Memory write rules after each tutor interaction
- Memory retrieval strategy for profile-aware tutoring
- Session summarization placeholder flow
- Dashboard signals for recent activity and progress trends

### Output

- The tutoring system can reuse prior context instead of treating every message as isolated

## Stage 7: Persistence Layer

Goal: Replace mock in-memory data with a real database-backed storage layer.

### Deliverables

- Choose MongoDB or PostgreSQL based on product needs
- Introduce repository layer and persistence models
- Persist student profiles, sessions, messages, and memory records
- Add local migration or schema workflow
- Seed data for local development
- Update services to depend on repositories rather than mock models

### Output

- Data survives restarts and the app is ready for multi-user usage

## Stage 8: Authentication and User Management

Goal: Add the minimum secure account layer needed for real usage.

### Deliverables

- Signup, login, logout, and session handling
- Protected backend routes
- Frontend auth state and route guards
- Profile ownership checks
- Secure environment handling for secrets

### Output

- Students can securely access only their own profiles and learning sessions

## Stage 9: Quality, Testing, and Observability

Goal: Make the app reliable enough for iterative product development.

### Deliverables

- Unit tests for services and tutor routing logic
- Integration tests for key API flows
- Basic frontend component and page tests
- Request logging and error logging
- Health and readiness checks
- Linting and formatting setup

### Output

- The app can be changed with more confidence and failures are easier to diagnose

## Stage 10: Deployment and Production Readiness

Goal: Package the MVP so it can be shared, reviewed, and deployed.

### Deliverables

- Production environment configuration
- Frontend build and static hosting plan
- Backend deployment target and process
- CORS and API origin hardening
- Basic rate limiting and abuse protections
- Release checklist and rollback notes

### Output

- A deployable MVP with reasonable production safeguards

## Suggested Build Order

1. Stage 1: Core Product Foundation
2. Stage 2: Student Profile and Onboarding
3. Stage 3: Chat Experience MVP
4. Stage 4: Orchestrator and Tutor Routing
5. Stage 5: LLM Provider Abstraction
6. Stage 6: Memory and Learning Context
7. Stage 7: Persistence Layer
8. Stage 8: Authentication and User Management
9. Stage 9: Quality, Testing, and Observability
10. Stage 10: Deployment and Production Readiness

## Near-Term MVP Cut

If the goal is to get to a strong first usable version quickly, treat these as the MVP cutoff:

- Stage 1 complete
- Stage 2 complete
- Stage 3 complete
- Stage 4 complete
- Stage 5 partially complete with one provider
- Stage 7 complete for basic persistence

Authentication, deeper memory features, and deployment hardening can follow immediately after that cut if needed.
