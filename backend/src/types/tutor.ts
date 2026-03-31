import type {
  ChatMessage,
  OrchestratorDecision,
  StudentProfile
} from "./domain.js";

export interface GenerateTutorAgentInput {
  decision: OrchestratorDecision;
  studentProfile: StudentProfile;
  sessionId: string;
  studentMessage: string;
  recentMessages: ChatMessage[];
}

