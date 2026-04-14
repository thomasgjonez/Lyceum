import type {
  ApiChatRequest,
  ApiChatResponse,
  ApiCreateSessionRequest,
  ApiErrorPayload,
  ApiLoginRequest,
  ApiOnboardingRequest,
  ApiOnboardingResponse,
  ApiResponse,
  ApiSignupRequest,
  CurrentUserResponseData,
  DashboardResponseData,
  LearningSession,
  SessionListResponseData,
  SessionResponseData,
  StudentProfile,
  StudentProfileResponseData,
  UserAccount
} from "@/types/api";
import { getAuthToken } from "./localState";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

export class ApiClientError extends Error {
  code: string;
  details?: string[];
  status: number;

  constructor(status: number, error: ApiErrorPayload) {
    super(error.message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = error.code;
    this.details = error.details;
  }
}

async function request<TResponse>(path: string, init?: RequestInit): Promise<TResponse> {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {})
    }
  });

  const body = (await response.json().catch(() => null)) as ApiResponse<TResponse> | null;

  if (!response.ok || !body?.success) {
    const fallbackError: ApiErrorPayload = {
      code: "REQUEST_FAILED",
      message: `Request failed with status ${response.status}`
    };

    throw new ApiClientError(response.status, body && !body.success ? body.error : fallbackError);
  }

  return body.data;
}

export async function signup(body: ApiSignupRequest): Promise<{ token: string; user: UserAccount }> {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export async function login(body: ApiLoginRequest): Promise<{ token: string; user: UserAccount }> {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export async function getCurrentUserRequest(): Promise<UserAccount> {
  const response = await request<CurrentUserResponseData>("/api/auth/me", {
    method: "GET"
  });

  return response.user;
}

export function sendChatMessage(body: ApiChatRequest): Promise<ApiChatResponse> {
  return request<ApiChatResponse>("/api/chat", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export async function createSession(body: ApiCreateSessionRequest): Promise<LearningSession> {
  const response = await request<SessionResponseData>("/api/chat/sessions", {
    method: "POST",
    body: JSON.stringify(body)
  });

  return response.session;
}

export async function listSessions(studentId: string): Promise<LearningSession[]> {
  const response = await request<SessionListResponseData>(
    `/api/chat/sessions?studentId=${encodeURIComponent(studentId)}`,
    {
      method: "GET"
    }
  );

  return response.sessions;
}

export async function getSession(sessionId: string): Promise<LearningSession> {
  const response = await request<SessionResponseData>(`/api/chat/sessions/${sessionId}`, {
    method: "GET"
  });

  return response.session;
}

export function submitOnboarding(body: ApiOnboardingRequest): Promise<ApiOnboardingResponse> {
  return request<ApiOnboardingResponse>("/api/profile/onboarding", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export async function getStudentProfile(studentId: string): Promise<StudentProfile> {
  const response = await request<StudentProfileResponseData>(`/api/profile/${studentId}`, {
    method: "GET"
  });

  return response.profile;
}

export async function getMyProfile(): Promise<StudentProfile> {
  const response = await request<StudentProfileResponseData>("/api/profile/me", {
    method: "GET"
  });

  return response.profile;
}

export function getDashboard(studentId: string): Promise<DashboardResponseData> {
  return request<DashboardResponseData>(`/api/profile/${studentId}/dashboard`, {
    method: "GET"
  });
}
