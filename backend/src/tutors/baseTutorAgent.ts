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
    const suggestedNextStep =
      toolResult.suggestedNextStep || options.suggestedNextStep;

    return {
      agentId: this.definition.id,
      tutorType: this.definition.id,
      message: [...options.intro, toolResult.result].join(" ").trim(),
      rationale: options.rationale,
      goalCompleted: toolResult.conclude || toolResult.subtaskCompleted,
      suggestedNextStep,
      toolResult: {
        ...toolResult,
        result: [...options.intro, toolResult.result].join(" ").trim(),
        conclude: toolResult.conclude || toolResult.subtaskCompleted,
        subtaskCompleted: toolResult.conclude || toolResult.subtaskCompleted,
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
