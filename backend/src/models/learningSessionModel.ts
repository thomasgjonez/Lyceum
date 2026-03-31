import { learningSessions } from "./mockData.js";
import type { ChatMessage, LearningSession } from "../types/domain.js";

class LearningSessionModel {
  getById(sessionId: string): LearningSession | undefined {
    return learningSessions.get(sessionId);
  }

  addMessage(sessionId: string, message: ChatMessage): LearningSession {
    const existingSession = learningSessions.get(sessionId);
    const session =
      existingSession ??
      ({
        id: sessionId,
        studentId: message.studentId,
        topic: "General tutoring",
        messages: [],
        startedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } satisfies LearningSession);

    session.messages.push(message);
    session.updatedAt = new Date().toISOString();
    learningSessions.set(sessionId, session);

    return session;
  }
}

export const learningSessionModel = new LearningSessionModel();

