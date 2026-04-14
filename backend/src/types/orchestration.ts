import type { ChatMessage, StudentProfile, TutorToolHandoff, TutorType } from "./domain.js";

export interface OrchestratorDecision {
  action: "respond_directly" | "call_tutor" | "conclude";
  reasoning: string;
  userGoal: string;
  currentSubtask: string;
  responseToUser?: string;
  selectedTutor?: TutorType;
  handoff?: TutorToolHandoff;
}

export interface OrchestratorTurnContext {
  studentProfile: StudentProfile;
  latestStudentMessage: string;
  recentMessages: ChatMessage[];
  activeTutor?: TutorType;
  activeHandoff?: TutorToolHandoff;
}
