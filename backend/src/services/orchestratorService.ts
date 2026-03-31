import { orchestratorAgent } from "../agents/orchestratorAgent.js";
import { studentProfileModel } from "../models/studentProfileModel.js";
import { memoryService } from "./memoryService.js";
import { tutorRouterService } from "./tutorRouterService.js";
import type { ChatMessage, ChatRequestBody, TutorResponse } from "../types/domain.js";

class OrchestratorService {
  async handleChatTurn(input: ChatRequestBody): Promise<{
    decision: Awaited<ReturnType<typeof orchestratorAgent.decideTutor>>;
    response: TutorResponse;
    recentMessages: ChatMessage[];
  }> {
    const profile = studentProfileModel.getById(input.studentId);

    if (!profile) {
      throw new Error("Student profile not found. Complete onboarding before starting chat.");
    }

    // Example flow:
    // 1. Fetch the current student profile
    // 2. Fetch recent messages and memory for context
    // 3. Let the orchestrator decide which tutor should respond
    // 4. Route the request to the selected tutor agent
    // 5. Update session memory and message history
    // 6. Return the tutor response to the client
    const recentMessages = memoryService.getRecentMessages(input.sessionId, 8);
    const decision = await orchestratorAgent.decideTutor({
      studentProfile: profile,
      message: input.message,
      recentMessages
    });

    const response = await tutorRouterService.generateTutorResponse({
      decision,
      studentProfile: profile,
      sessionId: input.sessionId,
      studentMessage: input.message,
      recentMessages
    });

    memoryService.appendStudentMessage(input.sessionId, input.studentId, input.message);
    memoryService.appendTutorMessage(input.sessionId, input.studentId, response);

    return {
      decision,
      response,
      recentMessages: memoryService.getRecentMessages(input.sessionId, 10)
    };
  }
}

export const orchestratorService = new OrchestratorService();

