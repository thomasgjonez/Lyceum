import type { UserAccount } from "@/types/api";

const ACTIVE_STUDENT_ID_KEY = "ai-tutor.activeStudentId";
const ACTIVE_SESSION_ID_KEY = "ai-tutor.activeSessionId";
const AUTH_TOKEN_KEY = "ai-tutor.authToken";
const AUTH_USER_KEY = "ai-tutor.authUser";

export const APP_STATE_EVENT = "ai-tutor:state-changed";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function emitStateChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(APP_STATE_EVENT));
  }
}

function readJson<T>(key: string): T | null {
  if (!canUseStorage()) {
    return null;
  }

  const value = window.localStorage.getItem(key);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function getAuthToken(): string | null {
  return canUseStorage() ? window.localStorage.getItem(AUTH_TOKEN_KEY) : null;
}

export function hasAuthToken(): boolean {
  return Boolean(getAuthToken());
}

export function setAuthSession(token: string, user: UserAccount): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  emitStateChange();
}

export function clearAuthSession(): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(AUTH_TOKEN_KEY);
  window.localStorage.removeItem(AUTH_USER_KEY);
  window.localStorage.removeItem(ACTIVE_STUDENT_ID_KEY);
  window.localStorage.removeItem(ACTIVE_SESSION_ID_KEY);
  emitStateChange();
}

export function getCurrentUser(): UserAccount | null {
  return readJson<UserAccount>(AUTH_USER_KEY);
}

export function getActiveStudentId(): string | null {
  return canUseStorage() ? window.localStorage.getItem(ACTIVE_STUDENT_ID_KEY) : null;
}

export function setActiveStudentId(studentId: string): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(ACTIVE_STUDENT_ID_KEY, studentId);
  emitStateChange();
}

export function getActiveSessionId(): string | null {
  return canUseStorage() ? window.localStorage.getItem(ACTIVE_SESSION_ID_KEY) : null;
}

export function setActiveSessionId(sessionId: string): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(ACTIVE_SESSION_ID_KEY, sessionId);
  emitStateChange();
}
