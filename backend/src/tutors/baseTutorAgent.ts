import { llmService } from "../services/llmService.js";
import type { TutorResponse, TutorToolResult } from "../types/domain.js";
import type {
  GenerateTutorAgentInput,
  TutorAgent,
  TutorAgentDefinition,
} from "../types/tutor.js";
import { buildTutorPrompt } from "../utils/promptBuilder.js";

export abstract class BaseTutorAgent implements TutorAgent {
  constructor(public readonly definition: TutorAgentDefinition) {}

  protected async generateToolResult(
    input: GenerateTutorAgentInput
  ): Promise<TutorToolResult> {
    const prompt = buildTutorPrompt({
      tutorType: this.definition.id,
      studentProfile: input.studentProfile,
      latestStudentMessage: input.latestStudentMessage,
      recentMessages: input.recentMessages,
      handoff: input.handoff,
      definition: this.definition,
    });

    return llmService.generateJson<TutorToolResult>({
      prompt
    });
  }

  protected buildSharedResponse(
    input: GenerateTutorAgentInput,
    options: {
      intro: string[];
      rationale: string;
      suggestedNextStep: string;
    },
    toolResult: TutorToolResult
  ): TutorResponse {
    const conclude = toolResult.conclude || toolResult.subtaskCompleted;
    const renderedMessage = conclude
      ? buildConcludingTutorMessage({
          rawResult: toolResult.result,
          studentName: input.studentProfile.name,
          tutorName: this.definition.displayName,
        })
      : [...options.intro, toolResult.result].join(" ").trim();
    const suggestedNextStep =
      conclude
        ? "Return control to the orchestrator."
        : toolResult.suggestedNextStep || options.suggestedNextStep;

    return {
      agentId: this.definition.id,
      tutorType: this.definition.id,
      message: renderedMessage,
      rationale: options.rationale,
      goalCompleted: conclude,
      suggestedNextStep,
      toolResult: {
        ...toolResult,
        result: renderedMessage,
        conclude,
        subtaskCompleted: conclude,
        suggestedNextStep,
      },
      metadata: {
        tutorName: this.definition.displayName,
        currentSubtask: input.handoff.currentSubtask,
      },
    };
  }

  abstract generateResponse(
    input: GenerateTutorAgentInput
  ): Promise<TutorResponse>;
}

function buildConcludingTutorMessage(input: {
  rawResult: string;
  studentName: string;
  tutorName: string;
}): string {
  const normalized = input.rawResult.trim();
  const opensNewWork =
    normalized.includes("?") ||
    /\b(would you like|do you want|try another|next step|practice more|keep going|continue with)\b/i.test(
      normalized
    );

  if (normalized && !opensNewWork) {
    return normalized;
  }

  return `Glad to hear it, ${input.studentName}. It sounds like this goal is complete. ${input.tutorName} is concluding here.`;
}
