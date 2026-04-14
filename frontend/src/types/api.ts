import type {
  AgentId,
  LearningStyle,
  PacingPreference,
  SkillLevel,
  TutorType
} from "../../../shared/src/contracts.js";

export type {
  ApiErrorPayload,
  ApiResponse,
  AuthResponseData,
  ChatRequestBody as ApiChatRequest,
  ChatResponseData as ApiChatResponse,
  CreateSessionRequestBody as ApiCreateSessionRequest,
  CurrentUserResponseData,
  DashboardResponseData,
  LoginRequestBody as ApiLoginRequest,
  OnboardingRequestBody as ApiOnboardingRequest,
  OnboardingResponseData as ApiOnboardingResponse,
  SessionListResponseData,
  SessionResponseData,
  SignupRequestBody as ApiSignupRequest,
  StudentProfileResponseData
} from "../../../shared/src/api.js";

export type {
  DashboardSummary,
  AgentId,
  LearningSession,
  LearningStyle,
  MemoryRecord,
  PacingPreference,
  SkillLevel,
  StudentProfile,
  TutorType,
  UserAccount
} from "../../../shared/src/contracts.js";

export interface ProfileFormValues {
  name: string;
  email: string;
  goalsText: string;
  skillLevel: SkillLevel;
  learningStyle: LearningStyle;
  subjectFocusText: string;
  pacingPreference: PacingPreference;
}

export interface AuthFormValues {
  name: string;
  email: string;
  password: string;
}

export interface UiMessage {
  id: string;
  role: "student" | "assistant";
  content: string;
  agentId?: AgentId;
  tutorType?: TutorType;
  status?: "pending" | "failed" | "sent";
}
