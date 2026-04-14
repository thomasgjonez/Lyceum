import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { authService } from "./authService.js";
import { profileService } from "./profileService.js";
import { sessionService } from "./sessionService.js";
import { tutorToolService } from "./tutorToolService.js";

test("tutor tools support conclude, practice generation, evaluation, and memory read/write", async () => {
  const tempDirectory = await mkdtemp(path.join(tmpdir(), "ai-tutor-tools-"));
  process.env.DATA_STORE_FILE = path.join(tempDirectory, "store.json");

  try {
    const signup = await authService.signup({
      name: "Tool Student",
      email: "tools@example.com",
      password: "password123"
    });

    const profile = await profileService.saveProfile(signup.user.id, {
      name: "Tool Student",
      email: "tools@example.com",
      goals: ["Understand algebra"],
      skillLevel: "beginner",
      learningStyle: "mixed",
      subjectFocus: ["Algebra"],
      pacingPreference: "guided"
    });

    const session = await sessionService.createSession(signup.user.id, {
      studentId: profile.profile.id,
      topic: "Addition"
    });

    const agentInput = {
      plan: {
        action: "call_tutor" as const,
        userGoal: "Help the student understand addition.",
        currentSubtask: "Explain addition with one example.",
        reasoning: "Minerva should handle this concept explanation.",
        confidence: 0.9,
        selectedTutor: "concept-tutor" as const,
        handoff: {
          userGoal: "Help the student understand addition.",
          currentSubtask: "Explain addition with one example.",
          relevantContext: "Fresh concept introduction.",
          constraints: "Keep it beginner-friendly.",
          desiredOutput: "A clear explanation and one example.",
          preferredTutor: "concept-tutor" as const
        }
      },
      studentProfile: profile.profile,
      sessionId: session.session.id,
      latestStudentMessage: "Can you explain addition?",
      handoff: {
        userGoal: "Help the student understand addition.",
        currentSubtask: "Explain addition with one example.",
        relevantContext: "Fresh concept introduction.",
        constraints: "Keep it beginner-friendly.",
        desiredOutput: "A clear explanation and one example.",
        preferredTutor: "concept-tutor" as const
      },
      recentMessages: []
    };

    const memoryWrite = await tutorToolService.execute({
      toolCall: {
        toolName: "session_memory_write",
        arguments: {
          kind: "progress",
          content: "The student understood the idea of combining quantities."
        }
      },
      tutorName: "Minerva",
      tutorType: "concept-tutor",
      agentInput
    });

    assert.match(memoryWrite.trace.result, /Stored progress memory/i);

    const memoryRead = await tutorToolService.execute({
      toolCall: {
        toolName: "session_memory_read",
        arguments: {
          kind: "progress",
          limit: 3
        }
      },
      tutorName: "Minerva",
      tutorType: "concept-tutor",
      agentInput
    });

    assert.match(memoryRead.trace.result, /combining quantities/i);

    const practice = await tutorToolService.execute({
      toolCall: {
        toolName: "generate_practice",
        arguments: {
          topic: "addition",
          difficulty: "beginner",
          count: 2
        }
      },
      tutorName: "Coach",
      tutorType: "practice-coach",
      agentInput
    });

    assert.match(practice.trace.result, /1\.|Practice item/i);

    const evaluation = await tutorToolService.execute({
      toolCall: {
        toolName: "evaluate_answer",
        arguments: {
          topic: "addition",
          studentAnswer: "Addition means putting numbers together to get a total."
        }
      },
      tutorName: "Socrates",
      tutorType: "socratic-tutor",
      agentInput
    });

    assert.match(evaluation.trace.result, /Assessment:|Feedback:/i);

    const conclude = await tutorToolService.execute({
      toolCall: {
        toolName: "conclude",
        arguments: {
          farewellMessage: "Glad to hear it. Minerva is concluding here."
        }
      },
      tutorName: "Minerva",
      tutorType: "concept-tutor",
      agentInput
    });

    assert.equal(conclude.finalResult?.conclude, true);
    assert.match(conclude.finalResult?.result ?? "", /concluding here/i);
  } finally {
    delete process.env.DATA_STORE_FILE;
  }
});
