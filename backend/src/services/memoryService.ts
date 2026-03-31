import { learningSessionModel } from "../models/learningSessionModel.js";
import type { ChatMessage, TutorResponse } from "../types/domain.js";

class MemoryService {
  getRecentMessages(sessionId: string, limit = 10): ChatMessage[] {
    const session = learningSessionModel.getById(sessionId);
    return session ? session.messages.slice(-limit) : [];
  }

  appendStudentMessage(sessionId: string, studentId: string, content: string): void {
    learningSessionModel.addMessage(sessionId, {
      id: crypto.randomUUID(),
      sessionId,
      studentId,
      role: "student",
      content,
      createdAt: new Date().toISOString()
    });
  }

  appendTutorMessage(sessionId: string, studentId: string, response: TutorResponse): void {
    learningSessionModel.addMessage(sessionId, {
      id: crypto.randomUUID(),
      sessionId,
      studentId,
      role: "assistant",
      content: response.message,
      tutorType: response.tutorType,
      createdAt: new Date().toISOString()
    });
  }
}

export const memoryService = new MemoryService();

