import { serviceUnavailable } from "../utils/errors.js";
import { llmService } from "../services/llmService.js";
import type { TutorResponse, TutorToolExecution, TutorToolResult } from "../types/domain.js";
import type {
  GenerateTutorAgentInput,
  TutorAgent,
  TutorAgentDefinition,
} from "../types/tutor.js";
import { tutorToolService } from "../services/tutorToolService.js";
import { buildTutorPrompt } from "../utils/promptBuilder.js";

const MAX_TUTOR_TOOL_STEPS = 3;

export abstract class BaseTutorAgent implements TutorAgent {
  constructor(public readonly definition: TutorAgentDefinition) {}

  protected async generateToolResult(
    input: GenerateTutorAgentInput
  ): Promise<TutorToolResult> {
    const toolTrace: TutorToolExecution[] = [];

    for (let step = 0; step < MAX_TUTOR_TOOL_STEPS; step += 1) {
      const prompt = buildTutorPrompt({
        tutorType: this.definition.id,
        studentProfile: input.studentProfile,
        latestStudentMessage: input.latestStudentMessage,
        recentMessages: input.recentMessages,
        handoff: input.handoff,
        definition: this.definition,
        toolTrace,
      });

      const modelResult = await llmService.generateJson<TutorToolResult>({
        prompt
      });

      if (!modelResult.toolCall) {
        return {
          ...modelResult,
          toolTrace,
        };
      }

      if (
        !modelResult.toolCall.toolName ||
        typeof modelResult.toolCall.toolName !== "string" ||
        !modelResult.toolCall.arguments ||
        typeof modelResult.toolCall.arguments !== "object"
      ) {
        return {
          ...modelResult,
          toolTrace,
          result:
            modelResult.result ||
            `${this.definition.displayName} could not complete a tool action, so it is replying directly instead.`,
          toolCall: undefined,
        };
      }

      const toolExecution = await tutorToolService.execute({
        toolCall: modelResult.toolCall,
        tutorName: this.definition.displayName,
        tutorType: this.definition.id,
        agentInput: input
      });

      if (!toolExecution?.trace) {
        return {
          ...modelResult,
          toolTrace,
          result:
            modelResult.result ||
            `${this.definition.displayName} could not use a tool safely, so it is replying directly instead.`,
          toolCall: undefined,
        };
      }

      toolTrace.push(toolExecution.trace);

      if (toolExecution.finalResult) {
        return {
          ...toolExecution.finalResult,
          toolTrace,
        };
      }
    }

    throw serviceUnavailable(`${this.definition.displayName} exceeded the tutor tool-call limit for a single turn.`);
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
