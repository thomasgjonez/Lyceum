import type {
  ApiErrorPayload,
  ApiChatRequest,
  ApiChatResponse,
  ApiOnboardingRequest,
  ApiOnboardingResponse,
  ApiResponse,
  StudentProfile,
  StudentProfileResponseData
} from "@/types/api";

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
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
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

export function sendChatMessage(body: ApiChatRequest): Promise<ApiChatResponse> {
  return request<ApiChatResponse>("/api/chat", {
    method: "POST",
    body: JSON.stringify(body)
  });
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
