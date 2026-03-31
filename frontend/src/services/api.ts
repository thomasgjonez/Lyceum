import type {
  ApiChatRequest,
  ApiChatResponse,
  ApiOnboardingRequest,
  ApiOnboardingResponse
} from "@/types/api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

async function request<TResponse>(path: string, init?: RequestInit): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(errorBody?.error ?? `Request failed with status ${response.status}`);
  }

  return (await response.json()) as TResponse;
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
