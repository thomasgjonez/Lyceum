# Tutor Capability Tools

This folder defines the tutor specialists that the LLM orchestrator can call as capability tools.

## Design Rules

- The orchestrator is always the conversation owner.
- The frontend never calls a tutor directly.
- Tutor selection is decided by the orchestrator model using tool descriptions, not fixed name routing.
- Each tutor exposes:
  - capability metadata
  - role and teaching style
  - structured handoff input handling
  - structured result output
  - a `generateResponse(...)` method

## Tutor Capability Profiles

- `concept-tutor` / `Minerva`
  - Best for: direct explanation, concept introduction, examples, clarification
  - Teaching style: clear, structured, example-driven
  - Avoid when: the user mainly wants drills or guided questioning
- `socratic-tutor` / `Socrates`
  - Best for: guided reasoning, hints, student-led discovery, reasoning checks
  - Teaching style: reflective, probing, question-first
  - Avoid when: the user wants a direct answer or is asking a meta/system question
- `practice-coach` / `Coach`
  - Best for: drills, short exercises, answer checking, repetition
  - Teaching style: active, focused, feedback-oriented
  - Avoid when: the student first needs a clean explanation

## Current Delegation Flow

1. The user message goes to the orchestrator first.
2. The orchestrator model decides whether to answer directly, call a tutor tool, or conclude.
3. If it calls a tutor, it creates a structured handoff:
   - user goal
   - current subtask
   - relevant context
   - constraints
   - desired output
4. The selected tutor receives the baton and handles subsequent user turns directly.
5. The tutor keeps the baton until it returns `conclude: true` or the user explicitly says `conclude`.
6. Once concluded, control returns to the orchestrator.
