import type { LearningSession, MemoryRecord, TutorResponse } from "../types/domain.js";
import { appRepository } from "../repositories/appRepository.js";

class MemoryService {
  async getRecentMessages(sessionId: string, limit = 10): Promise<LearningSession["messages"]> {
    const session = await appRepository.getSessionById(sessionId);
    return session ? session.messages.slice(-limit) : [];
  }

  async getRecentMemory(studentId: string, limit = 5): Promise<MemoryRecord[]> {
    const memory = await appRepository.listMemoryByStudentId(studentId);
    return memory.slice(0, limit);
  }

  async writeInteractionMemory(session: LearningSession, response: TutorResponse): Promise<void> {
    const latestStudentMessage = session.messages.filter((message) => message.role === "student").at(-1);
    const summaryContent = [
      `Topic: ${session.currentTopic}.`,
      latestStudentMessage ? `Student asked: ${latestStudentMessage.content}` : null,
      `Tutor type: ${response.tutorType}.`,
      `Next step: ${response.suggestedNextStep ?? "Continue the tutoring flow."}`
    ]
      .filter(Boolean)
      .join(" ");

    await appRepository.appendMemory({
      id: crypto.randomUUID(),
      studentId: session.studentId,
      sessionId: session.id,
      kind: "summary",
      content: summaryContent,
      createdAt: new Date().toISOString()
    });
  }
}

export const memoryService = new MemoryService();
