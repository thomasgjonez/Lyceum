import type {
  ChatMessage,
  DashboardSummary,
  LearningSession,
  AgentId,
  LearningStyle,
  MemoryRecord,
  OrchestratorPlan,
  PacingPreference,
  SkillLevel,
  StudentProfile,
  TutorResponse,
  UserAccount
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

export interface CreateSessionRequestBody {
  studentId: string;
  topic?: string;
}

export interface ChatResponseData {
  orchestratorPlan: OrchestratorPlan;
  tutorResponse: TutorResponse;
  session: LearningSession;
  recentMessages: ChatMessage[];
  activeSpeaker: AgentId;
  activeSpeakerLabel: string;
  batonReturned: boolean;
}

export interface SessionResponseData {
  session: LearningSession;
}

export interface SessionListResponseData {
  sessions: LearningSession[];
}

export interface OnboardingRequestBody {
  name: string;
  email?: string;
  goals: string[];
  skillLevel: SkillLevel;
  learningStyle: LearningStyle;
  subjectFocus: string[];
  pacingPreference: PacingPreference;
}

export interface OnboardingResponseData {
  profile: StudentProfile;
}

export interface StudentProfileResponseData {
  profile: StudentProfile;
}

export interface DashboardResponseData {
  profile: StudentProfile;
  recentSessions: LearningSession[];
  recentMemory: MemoryRecord[];
  summary: DashboardSummary;
}

export interface SignupRequestBody {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequestBody {
  email: string;
  password: string;
}

export interface AuthResponseData {
  token: string;
  user: UserAccount;
}

export interface CurrentUserResponseData {
  user: UserAccount;
}
