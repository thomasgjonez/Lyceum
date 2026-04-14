import { orchestratorAgent } from "../agents/orchestratorAgent.js";
import { appRepository } from "../repositories/appRepository.js";
import { sessionService } from "./sessionService.js";
import { tutorRouterService } from "./tutorRouterService.js";
import type { ChatRequestBody, ChatResponseData } from "../types/api.js";
import type {
  AgentId,
  LearningSession,
  TutorResponse,
  TutorType
} from "../types/domain.js";
import { forbidden, notFound, serviceUnavailable } from "../utils/errors.js";
import { logger } from "../utils/logger.js";

class OrchestratorService {
  async handleChatTurn(userId: string, input: ChatRequestBody): Promise<ChatResponseData> {
    const [profile, session] = await Promise.all([
      appRepository.getProfileById(input.studentId),
      appRepository.getSessionById(input.sessionId)
    ]);

    if (!profile) {
      throw notFound("Student profile not found. Complete onboarding before starting chat.");
    }

    if (profile.userId !== userId) {
      throw forbidden();
    }

    if (!session) {
      throw notFound("Learning session not found. Start a new session before sending a message.");
    }

    if (session.userId !== userId || session.studentId !== input.studentId) {
      throw forbidden();
    }

    const studentMessage = buildStudentMessage({
      sessionId: session.id,
      studentId: profile.id,
      content: input.message
    });

    let workingSession: LearningSession = {
      ...session,
      messages: [...session.messages, studentMessage],
      currentTopic: inferCurrentTopic(input.message, session.currentTopic, profile.subjectFocus),
      updatedAt: new Date().toISOString()
    };

    if (workingSession.activeTutor) {
      return this.handleActiveTutorTurn(profile.id, input, workingSession);
    }

    const decision = await orchestratorAgent.decideNextAction({
      studentProfile: profile,
      latestStudentMessage: input.message,
      recentMessages: workingSession.messages.slice(-10),
      activeTutor: workingSession.activeTutor,
      activeHandoff: workingSession.activeHandoff
    });

    logger.info("orchestrator decision", {
      sessionId: session.id,
      action: decision.action,
      selectedTutor: decision.selectedTutor ?? null,
      currentSubtask: decision.currentSubtask
    });

    if (decision.action === "respond_directly" || decision.action === "conclude") {
      const responseToUser = decision.responseToUser?.trim();
      if (!responseToUser) {
        throw serviceUnavailable("The orchestrator returned a direct response without a message.");
      }

      const updatedSession = await this.saveOrchestratorMessage({
        session: workingSession,
        sessionId: session.id,
        studentId: profile.id,
        content: responseToUser,
        summary: decision.reasoning,
        clearTutor: true
      });

      return {
        orchestratorPlan: orchestratorAgent.toPlan(decision),
        tutorResponse: buildOrchestratorTutorResponse({
          message: responseToUser,
          rationale: decision.reasoning,
          goalCompleted: decision.action === "conclude"
        }),
        session: updatedSession,
        recentMessages: updatedSession.messages.slice(-10),
        activeSpeaker: "orchestrator",
        activeSpeakerLabel: orchestratorAgent.getSpeakerLabel("orchestrator"),
        batonReturned: decision.action === "conclude"
      };
    }

    const selectedTutor = normalizeTutorId(decision.selectedTutor);
    const handoff = decision.handoff;

    if (!selectedTutor || !handoff) {
      throw serviceUnavailable("The orchestrator asked to call a tutor without a valid handoff.");
    }

    const plan = orchestratorAgent.toPlan({
      ...decision,
      selectedTutor
    });

    const tutorResponse = await tutorRouterService.generateTutorResponse({
      plan,
      handoff,
      studentProfile: profile,
      sessionId: input.sessionId,
      latestStudentMessage: input.message,
      recentMessages: workingSession.messages.slice(-10)
    });

    logger.info("tutor tool result", {
      sessionId: session.id,
      tutor: selectedTutor,
      conclude: tutorResponse.toolResult?.conclude ?? tutorResponse.goalCompleted,
      confidence: tutorResponse.toolResult?.confidence ?? null,
      suggestedNextStep: tutorResponse.toolResult?.suggestedNextStep ?? tutorResponse.suggestedNextStep ?? null
    });

    return this.finalizeTutorTurn({
      sessionId: session.id,
      studentId: profile.id,
      session: workingSession,
      tutor: selectedTutor,
      handoff,
      tutorResponse,
      plan
    });
  }

  private async handleActiveTutorTurn(
    studentId: string,
    input: ChatRequestBody,
    session: LearningSession
  ): Promise<ChatResponseData> {
    if (shouldForceConclude(input.message)) {
      const updatedSession = await this.saveOrchestratorMessage({
        session: {
          ...session,
          activeTutor: undefined,
          activeHandoff: undefined,
          currentGoal: undefined,
          goalStatus: "completed",
          activeSpeaker: "orchestrator"
        },
        sessionId: session.id,
        studentId,
        content: `${orchestratorAgent.getSpeakerLabel(session.activeTutor!)} has concluded. I am back in control of the conversation.`,
        summary: "The user asked the active tutor to conclude.",
        clearTutor: true
      });

      return {
        orchestratorPlan: {
          action: "conclude",
          userGoal: session.activeHandoff?.userGoal ?? "End the active tutor loop.",
          currentSubtask: session.activeHandoff?.currentSubtask ?? "Conclude the active tutoring loop.",
          reasoning: "The user explicitly asked the active tutor to conclude.",
          confidence: 1,
          selectedTutor: session.activeTutor
        },
        tutorResponse: buildOrchestratorTutorResponse({
          message: `${orchestratorAgent.getSpeakerLabel(session.activeTutor!)} has concluded. I am back in control of the conversation.`,
          rationale: "The orchestrator honored the user's conclude request.",
          goalCompleted: true
        }),
        session: updatedSession,
        recentMessages: updatedSession.messages.slice(-10),
        activeSpeaker: "orchestrator",
        activeSpeakerLabel: orchestratorAgent.getSpeakerLabel("orchestrator"),
        batonReturned: true
      };
    }

    const plan = {
      action: "call_tutor" as const,
      userGoal: session.activeHandoff?.userGoal ?? "Continue the current tutoring task.",
      currentSubtask: session.activeHandoff?.currentSubtask ?? session.currentGoal ?? "Continue the current tutoring task.",
      reasoning: `${orchestratorAgent.getSpeakerLabel(session.activeTutor!)} currently has the baton and should handle the next turn.`,
      confidence: 0.95,
      selectedTutor: session.activeTutor,
      handoff: session.activeHandoff
    };

    logger.info("active tutor turn", {
      sessionId: session.id,
      tutor: session.activeTutor,
      currentSubtask: plan.currentSubtask
    });

    const tutorResponse = await tutorRouterService.generateTutorResponse({
      plan,
      handoff: session.activeHandoff,
      studentProfile: (await appRepository.getProfileById(input.studentId))!,
      sessionId: input.sessionId,
      latestStudentMessage: input.message,
      recentMessages: session.messages.slice(-10)
    });

    logger.info("tutor tool result", {
      sessionId: session.id,
      tutor: session.activeTutor,
      conclude: tutorResponse.toolResult?.conclude ?? tutorResponse.goalCompleted,
      confidence: tutorResponse.toolResult?.confidence ?? null,
      suggestedNextStep: tutorResponse.toolResult?.suggestedNextStep ?? tutorResponse.suggestedNextStep ?? null
    });

    return this.finalizeTutorTurn({
      sessionId: session.id,
      studentId,
      session,
      tutor: session.activeTutor!,
      handoff: session.activeHandoff!,
      tutorResponse,
      plan
    });
  }

  private async finalizeTutorTurn(input: {
    sessionId: string;
    studentId: string;
    session: LearningSession;
    tutor: TutorType;
    handoff: NonNullable<LearningSession["activeHandoff"]>;
    tutorResponse: TutorResponse;
    plan: ChatResponseData["orchestratorPlan"];
  }): Promise<ChatResponseData> {
    const conclude = input.tutorResponse.toolResult?.conclude ?? input.tutorResponse.goalCompleted;

    const updatedSession: LearningSession = {
      ...input.session,
      messages: [
        ...input.session.messages,
        buildAssistantMessage({
          sessionId: input.sessionId,
          studentId: input.studentId,
          content: input.tutorResponse.message,
          agentId: input.tutorResponse.agentId,
          tutorType: input.tutorResponse.tutorType
        })
      ],
      lastTutorType: input.tutorResponse.tutorType,
      activeTutor: conclude ? undefined : input.tutor,
      activeSpeaker: conclude ? "orchestrator" : input.tutor,
      currentGoal: conclude ? undefined : input.handoff.currentSubtask,
      activeHandoff: conclude ? undefined : input.handoff,
      goalStatus: conclude ? "completed" : "in_progress",
      summary: input.tutorResponse.rationale,
      updatedAt: new Date().toISOString()
    };

    if (conclude) {
      updatedSession.messages = [
        ...updatedSession.messages,
        buildAssistantMessage({
          sessionId: input.sessionId,
          studentId: input.studentId,
          content: `${orchestratorAgent.getSpeakerLabel(input.tutor)} has completed the current goal. I have the baton again.`,
          agentId: "orchestrator"
        })
      ];
    }

    await sessionService.saveSession(updatedSession);

    return {
      orchestratorPlan: input.plan,
      tutorResponse: input.tutorResponse,
      session: updatedSession,
      recentMessages: updatedSession.messages.slice(-10),
      activeSpeaker: updatedSession.activeSpeaker ?? (conclude ? "orchestrator" : input.tutor),
      activeSpeakerLabel: orchestratorAgent.getSpeakerLabel(updatedSession.activeSpeaker ?? (conclude ? "orchestrator" : input.tutor)),
      batonReturned: conclude
    };
  }

  private async saveOrchestratorMessage(input: {
    session: LearningSession;
    sessionId: string;
    studentId: string;
    content: string;
    summary: string;
    clearTutor: boolean;
  }): Promise<LearningSession> {
    const updatedSession: LearningSession = {
      ...input.session,
      messages: [
        ...input.session.messages,
        buildAssistantMessage({
          sessionId: input.sessionId,
          studentId: input.studentId,
          content: input.content,
          agentId: "orchestrator"
        })
      ],
      activeSpeaker: "orchestrator",
      activeTutor: input.clearTutor ? undefined : input.session.activeTutor,
      activeHandoff: input.clearTutor ? undefined : input.session.activeHandoff,
      currentGoal: input.clearTutor ? undefined : input.session.currentGoal,
      goalStatus: input.clearTutor ? "completed" : input.session.goalStatus ?? "in_progress",
      summary: input.summary,
      updatedAt: new Date().toISOString()
    };

    await sessionService.saveSession(updatedSession);
    return updatedSession;
  }
}

function normalizeTutorId(tutorId: string | undefined): TutorType | undefined {
  if (!tutorId) {
    return undefined;
  }

  const normalized = tutorId.toLowerCase();
  if (normalized === "minerva" || normalized === "concept-tutor") {
    return "concept-tutor";
  }
  if (normalized === "socrates" || normalized === "socrates-tutor" || normalized === "socratic-tutor") {
    return "socratic-tutor";
  }
  if (normalized === "coach" || normalized === "practice-coach") {
    return "practice-coach";
  }

  return undefined;
}

function shouldForceConclude(message: string): boolean {
  return /\b(conclude|wrap up|hand back)\b/i.test(message);
}

function inferCurrentTopic(message: string, existingTopic: string, subjectFocus: string[]): string {
  const trimmed = message.trim();
  if (trimmed.length > 0 && trimmed.length <= 80) {
    return trimmed;
  }

  return existingTopic || subjectFocus[0] || "General tutoring";
}

function buildStudentMessage(input: {
  sessionId: string;
  studentId: string;
  content: string;
}) {
  return {
    id: crypto.randomUUID(),
    sessionId: input.sessionId,
    studentId: input.studentId,
    role: "student" as const,
    content: input.content,
    agentId: "orchestrator" as const,
    createdAt: new Date().toISOString()
  };
}

function buildAssistantMessage(input: {
  sessionId: string;
  studentId: string;
  content: string;
  agentId: AgentId;
  tutorType?: TutorType;
}) {
  return {
    id: crypto.randomUUID(),
    sessionId: input.sessionId,
    studentId: input.studentId,
    role: "assistant" as const,
    content: input.content,
    agentId: input.agentId,
    tutorType: input.tutorType,
    createdAt: new Date().toISOString()
  };
}

function buildOrchestratorTutorResponse(input: {
  message: string;
  rationale: string;
  goalCompleted: boolean;
}): TutorResponse {
  return {
    agentId: "orchestrator",
    message: input.message,
    rationale: input.rationale,
    goalCompleted: input.goalCompleted,
    suggestedNextStep: "Send the next message when you're ready."
  };
}

export const orchestratorService = new OrchestratorService();
