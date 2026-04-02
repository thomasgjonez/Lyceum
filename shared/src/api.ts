import type {
  ChatMessage,
  LearningStyle,
  OrchestratorDecision,
  SkillLevel,
  StudentProfile,
  TutorResponse
} from "./contracts.js";

export interface ApiMeta {
  timestamp: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: string[];
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: ApiMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorPayload;
  meta: ApiMeta;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface ChatRequestBody {
  studentId: string;
  sessionId: string;
  message: string;
}

export interface ChatResponseData {
  decision: OrchestratorDecision;
  response: TutorResponse;
  recentMessages: ChatMessage[];
}

export interface OnboardingRequestBody {
  name: string;
  email?: string;
  goals: string[];
  skillLevel: SkillLevel;
  learningStyle: LearningStyle;
}

export interface OnboardingResponseData {
  profile: StudentProfile;
}

export interface StudentProfileResponseData {
  profile: StudentProfile;
}
