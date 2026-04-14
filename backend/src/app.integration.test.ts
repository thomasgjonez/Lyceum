import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { authService } from "./services/authService.js";
import { orchestratorService } from "./services/orchestratorService.js";
import { profileService } from "./services/profileService.js";
import { sessionService } from "./services/sessionService.js";

test("signup, onboarding, session creation, and chat flow succeed across services", async () => {
  const tempDirectory = await mkdtemp(path.join(tmpdir(), "ai-tutor-test-"));
  process.env.DATA_STORE_FILE = path.join(tempDirectory, "store.json");

  try {
    const signup = await authService.signup({
      name: "Integration Student",
      email: "integration@example.com",
      password: "password123"
    });

    const profile = await profileService.saveProfile(signup.user.id, {
      name: "Integration Student",
      email: "integration@example.com",
      goals: ["Learn derivatives"],
      skillLevel: "intermediate",
      learningStyle: "socratic",
      subjectFocus: ["Calculus"],
      pacingPreference: "balanced"
    });

    const session = await sessionService.createSession(signup.user.id, {
      studentId: profile.profile.id,
      topic: "Derivatives"
    });

    const greeting = await orchestratorService.handleChatTurn(signup.user.id, {
      studentId: profile.profile.id,
      sessionId: session.session.id,
      message: "Hello"
    });

    assert.equal(greeting.activeSpeaker, "orchestrator");
    assert.equal(greeting.orchestratorPlan.action, "respond_directly");
    assert.match(greeting.tutorResponse.message, /I’m here|I'll either help directly/i);

    const chat = await orchestratorService.handleChatTurn(signup.user.id, {
      studentId: profile.profile.id,
      sessionId: session.session.id,
      message: "Why does the derivative represent a rate of change?"
    });

    assert.equal(profile.profile.subjectFocus[0], "Calculus");
    assert.equal(session.session.currentTopic, "Derivatives");
    assert.equal(chat.session.messages.length, 4);
    assert.equal(chat.orchestratorPlan.action, "call_tutor");
    assert.equal(chat.orchestratorPlan.selectedTutor, "socratic-tutor");
    assert.ok(chat.orchestratorPlan.handoff);
    assert.equal(chat.session.goalStatus, "in_progress");
    assert.equal(chat.activeSpeaker, "socratic-tutor");
    assert.ok(chat.tutorResponse.message.length > 0);

    const delegated = await orchestratorService.handleChatTurn(signup.user.id, {
      studentId: profile.profile.id,
      sessionId: session.session.id,
      message: "conclude"
    });

    assert.equal(delegated.activeSpeaker, "orchestrator");
    assert.equal(delegated.batonReturned, true);
    assert.equal(delegated.session.messages.at(-1)?.agentId, "orchestrator");

    const conceptTurn = await orchestratorService.handleChatTurn(signup.user.id, {
      studentId: profile.profile.id,
      sessionId: session.session.id,
      message: "Minerva, explain derivatives with one example"
    });

    assert.equal(conceptTurn.tutorResponse.tutorType, "concept-tutor");
    assert.ok(["concept-tutor", "orchestrator"].includes(conceptTurn.activeSpeaker));
    assert.ok(["concept-tutor", "orchestrator"].includes(conceptTurn.session.messages.at(-1)?.agentId ?? ""));

    const followUp = await orchestratorService.handleChatTurn(signup.user.id, {
      studentId: profile.profile.id,
      sessionId: session.session.id,
      message: "Have Minerva conclude now"
    });

    assert.equal(followUp.batonReturned, true);
    assert.equal(followUp.activeSpeaker, "orchestrator");
    assert.equal(followUp.session.messages.at(-1)?.agentId, "orchestrator");
    assert.match(followUp.session.messages.at(-1)?.content ?? "", /back in control|baton again/i);

    const nextDelegation = await orchestratorService.handleChatTurn(signup.user.id, {
      studentId: profile.profile.id,
      sessionId: session.session.id,
      message: "Socrates, guide me through derivatives"
    });

    assert.equal(nextDelegation.activeSpeaker, "socratic-tutor");

    const socialWrapUp = await orchestratorService.handleChatTurn(signup.user.id, {
      studentId: profile.profile.id,
      sessionId: session.session.id,
      message: "Thank you"
    });

    assert.equal(socialWrapUp.activeSpeaker, "socratic-tutor");
    assert.equal(socialWrapUp.batonReturned, false);

    const metaQuestion = await orchestratorService.handleChatTurn(signup.user.id, {
      studentId: profile.profile.id,
      sessionId: session.session.id,
      message: "conclude"
    });

    assert.equal(metaQuestion.orchestratorPlan.action, "conclude");
    assert.equal(metaQuestion.activeSpeaker, "orchestrator");
    assert.match(metaQuestion.tutorResponse.message, /back in control|has concluded/i);
  } finally {
    delete process.env.DATA_STORE_FILE;
  }
});
