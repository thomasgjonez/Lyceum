import type { LearningSession, StudentProfile } from "../types/domain.js";

export const studentProfiles = new Map<string, StudentProfile>([
  [
    "student-demo",
    {
      id: "student-demo",
      name: "Demo Student",
      email: "demo@example.com",
      goals: ["Improve algebra fundamentals", "Build confidence with practice problems"],
      skillLevel: "beginner",
      learningStyle: "mixed",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]
]);

export const learningSessions = new Map<string, LearningSession>([
  [
    "session-demo",
    {
      id: "session-demo",
      studentId: "student-demo",
      topic: "Algebra foundations",
      messages: [],
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]
]);

