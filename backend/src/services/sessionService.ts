import type {
  CreateSessionRequestBody,
  SessionListResponseData,
  SessionResponseData
} from "../types/api.js";
import type { LearningSession } from "../types/domain.js";
import { appRepository } from "../repositories/appRepository.js";
import { forbidden, notFound } from "../utils/errors.js";

class SessionService {
  async createSession(userId: string, input: CreateSessionRequestBody): Promise<SessionResponseData> {
    const profile = await appRepository.getProfileById(input.studentId);
    if (!profile) {
      throw notFound("Student profile not found.");
    }

    if (profile.userId !== userId) {
      throw forbidden();
    }

    const now = new Date().toISOString();
    const session: LearningSession = {
      id: `session-${crypto.randomUUID()}`,
      studentId: profile.id,
      userId,
      topic: input.topic?.trim() || profile.subjectFocus[0] || "General tutoring",
      currentTopic: input.topic?.trim() || profile.subjectFocus[0] || "General tutoring",
      status: "active",
      summary: "Session started. Summary will improve as messages are exchanged.",
      messages: [],
      startedAt: now,
      updatedAt: now
    };

    await appRepository.saveSession(session);
    return { session };
  }

  async getSession(userId: string, sessionId: string): Promise<SessionResponseData> {
    const session = await appRepository.getSessionById(sessionId);
    if (!session) {
      throw notFound("Learning session not found.");
    }

    if (session.userId !== userId) {
      throw forbidden();
    }

    return { session };
  }

  async listSessions(userId: string, studentId: string): Promise<SessionListResponseData> {
    const profile = await appRepository.getProfileById(studentId);
    if (!profile) {
      throw notFound("Student profile not found.");
    }

    if (profile.userId !== userId) {
      throw forbidden();
    }

    return {
      sessions: await appRepository.listSessionsByStudentId(studentId)
    };
  }

  async saveSession(session: LearningSession): Promise<void> {
    await appRepository.saveSession(session);
  }
}

export const sessionService = new SessionService();
