export const SKILL_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export const LEARNING_STYLES = ["visual", "socratic", "practice", "mixed"] as const;
export const TUTOR_TYPES = ["concept-tutor", "socratic-tutor", "practice-coach"] as const;
export const MESSAGE_ROLES = ["student", "assistant", "system"] as const;

export type SkillLevel = (typeof SKILL_LEVELS)[number];
export type LearningStyle = (typeof LEARNING_STYLES)[number];
export type TutorType = (typeof TUTOR_TYPES)[number];
export type MessageRole = (typeof MESSAGE_ROLES)[number];

export interface StudentProfile {
  id: string;
  name: string;
  email?: string;
  goals: string[];
  skillLevel: SkillLevel;
  learningStyle: LearningStyle;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  studentId: string;
  role: MessageRole;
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
