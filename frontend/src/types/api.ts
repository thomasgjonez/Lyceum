export type {
  ApiErrorPayload,
  ApiResponse,
  ChatRequestBody as ApiChatRequest,
  ChatResponseData as ApiChatResponse,
  OnboardingRequestBody as ApiOnboardingRequest,
  OnboardingResponseData as ApiOnboardingResponse,
  StudentProfileResponseData
} from "../../../shared/src/api.js";

export type {
  LearningStyle,
  SkillLevel,
  StudentProfile,
  TutorType
} from "../../../shared/src/contracts.js";

export interface ProfileFormValues {
  name: string;
  email: string;
  goalsText: string;
  skillLevel: "beginner" | "intermediate" | "advanced";
  learningStyle: "visual" | "socratic" | "practice" | "mixed";
}

export interface UiMessage {
  id: string;
  role: "student" | "assistant";
  content: string;
}
