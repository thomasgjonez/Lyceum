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

export interface ChatMessage {
  id: string;
  sessionId: string;
  studentId: string;
  role: "student" | "assistant" | "system";
  content: string;
  tutorType?: TutorType;
  createdAt: string;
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
  metadata?: Record<string, string | number | boolean>;
}

export interface LearningSession {
  id: string;
  studentId: string;
  topic: string;
  messages: ChatMessage[];
  summary?: string;
  startedAt: string;
  updatedAt: string;
}

export interface ChatRequestBody {
  studentId: string;
  sessionId: string;
  message: string;
}

export interface OnboardingRequestBody {
  name: string;
  email?: string;
  goals: string[];
  skillLevel: StudentProfile["skillLevel"];
  learningStyle: StudentProfile["learningStyle"];
}

