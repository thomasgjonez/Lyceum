import test from "node:test";
import assert from "node:assert/strict";

import { orchestratorAgent } from "../agents/orchestratorAgent.js";

const profile = {
  id: "student-1",
  userId: "user-1",
  name: "Test Student",
  email: "test@example.com",
  goals: ["Master algebra"],
  skillLevel: "beginner" as const,
  learningStyle: "socratic" as const,
  subjectFocus: ["Algebra"],
  pacingPreference: "balanced" as const,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

test("orchestrator chooses a tutor tool through the LLM decision path", async () => {
  const decision = await orchestratorAgent.decideNextAction({
    studentProfile: profile,
    latestStudentMessage: "Why does this equation work?",
    recentMessages: [],
    activeTutor: undefined,
    activeHandoff: undefined
  });

  assert.equal(decision.action, "call_tutor");
  assert.equal(decision.selectedTutor, "socratic-tutor");
  assert.ok(decision.handoff);
  assert.match(decision.handoff?.currentSubtask ?? "", /Guide the student/i);
});

test("orchestrator maps agent ids to visible speaker labels", () => {
  assert.equal(orchestratorAgent.getSpeakerLabel("orchestrator"), "Orchestrator");
  assert.equal(orchestratorAgent.getSpeakerLabel("concept-tutor"), "Minerva");
  assert.equal(orchestratorAgent.getSpeakerLabel("socratic-tutor"), "Socrates");
  assert.equal(orchestratorAgent.getSpeakerLabel("practice-coach"), "Coach");
});

test("orchestrator answers tutor capability meta questions directly", async () => {
  const decision = await orchestratorAgent.decideNextAction({
    studentProfile: profile,
    latestStudentMessage: "Can I ask Minerva a question?",
    recentMessages: [],
    activeTutor: undefined,
    activeHandoff: undefined
  });

  assert.equal(decision.action, "respond_directly");
  assert.match(decision.responseToUser ?? "", /Ask in plain language|I’ll decide/i);
});

test("orchestrator delegates clear concept-teaching requests instead of teaching directly", async () => {
  const decision = await orchestratorAgent.decideNextAction({
    studentProfile: profile,
    latestStudentMessage: "Can you explain the concept of addition?",
    recentMessages: [],
    activeTutor: undefined,
    activeHandoff: undefined
  });

  assert.equal(decision.action, "call_tutor");
  assert.equal(decision.selectedTutor, "concept-tutor");
  assert.ok(decision.handoff);
  assert.match(decision.handoff?.currentSubtask ?? "", /Explain|addition/i);
});
