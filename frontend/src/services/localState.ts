const ACTIVE_STUDENT_ID_KEY = "ai-tutor.activeStudentId";
const ACTIVE_SESSION_ID_KEY = "ai-tutor.activeSessionId";
export const APP_STATE_EVENT = "ai-tutor:state-changed";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function emitStateChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(APP_STATE_EVENT));
  }
}

export function getActiveStudentId(): string | null {
  if (!canUseStorage()) {
    return null;
  }

  return window.localStorage.getItem(ACTIVE_STUDENT_ID_KEY);
}

export function setActiveStudentId(studentId: string): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(ACTIVE_STUDENT_ID_KEY, studentId);
  emitStateChange();
}

export function getActiveSessionId(): string | null {
  if (!canUseStorage()) {
    return null;
  }

  return window.localStorage.getItem(ACTIVE_SESSION_ID_KEY);
}

export function ensureActiveSessionId(): string {
  if (!canUseStorage()) {
    return crypto.randomUUID();
  }

  const existingSessionId = getActiveSessionId();
  if (existingSessionId) {
    return existingSessionId;
  }

  const nextSessionId = `session-${crypto.randomUUID()}`;
  window.localStorage.setItem(ACTIVE_SESSION_ID_KEY, nextSessionId);
  emitStateChange();
  return nextSessionId;
}
