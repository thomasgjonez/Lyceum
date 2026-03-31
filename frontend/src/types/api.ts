export type TutorType = "concept-tutor" | "socratic-tutor" | "practice-coach";

export interface StudentProfile {
  id: string;
  name: string;
  email?: string;
  goals: string[];
  skillLevel: "beginner" | "intermediate" | "advanced";
  learningStyle: "visual" | "socratic" | "practice" | "mixed";
  createdAt: string;
  updatedAt: string;
}

export interface OrchestratorDecision {
  tutorType: TutorType;
  reasoning: string;
  confidence: number;
}

export interface TutorResponse {
  tutorType: TutorType;
  message: string;
  suggestedNextStep?: string;
}

export interface ApiChatRequest {
  studentId: string;
  sessionId: string;
  message: string;
}

export interface ApiChatResponse {
  decision: OrchestratorDecision;
  response: TutorResponse;
  recentMessages: Array<{
    id: string;
    role: "student" | "assistant" | "system";
    content: string;
  }>;
}

export interface ApiOnboardingRequest {
  name: string;
  email?: string;
  goals: string[];
  skillLevel: StudentProfile["skillLevel"];
  learningStyle: StudentProfile["learningStyle"];
}

export interface ApiOnboardingResponse {
  message: string;
  data: StudentProfile;
}

export interface UiMessage {
  id: string;
  role: "student" | "assistant";
  content: string;
}

