import type {
  ChatMessage,
  OrchestratorPlan,
  StudentProfile,
  TutorCapability,
  TutorResponse,
  TutorToolHandoff,
  TutorType
} from "./domain.js";

export interface GenerateTutorAgentInput {
  plan: OrchestratorPlan;
  studentProfile: StudentProfile;
  sessionId: string;
  latestStudentMessage: string;
  handoff: TutorToolHandoff;
  recentMessages: ChatMessage[];
}

export interface TutorVoiceProfile {
  summary: string;
  toneRules: string[];
  stylisticHabits: string[];
  outputFormatRules: string[];
  forbiddenPhrases: string[];
}

export interface TutorAgentDefinition extends TutorCapability {
  role: string;
  personality: string[];
  teachingGoal: string;
  tools: string[];
  delegationNotes: string[];
  voiceProfile: TutorVoiceProfile;
}

export interface TutorAgent {
  definition: TutorAgentDefinition;
  generateResponse(input: GenerateTutorAgentInput): Promise<TutorResponse>;
}
