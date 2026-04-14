import { appRepository } from "../repositories/appRepository.js";
import type {
  MemoryKind,
  TutorToolCall,
  TutorToolExecution,
  TutorToolResult
} from "../types/domain.js";
import type { GenerateTutorAgentInput } from "../types/tutor.js";
import { llmService } from "./llmService.js";

interface ExecuteTutorToolInput {
  toolCall: TutorToolCall;
  tutorName: string;
  tutorType: string;
  agentInput: GenerateTutorAgentInput;
}

interface ExecuteTutorToolOutput {
  trace: TutorToolExecution;
  finalResult?: TutorToolResult;
}

class TutorToolService {
  async execute(input: ExecuteTutorToolInput): Promise<ExecuteTutorToolOutput> {
    switch (input.toolCall.toolName) {
      case "conclude":
        return this.executeConclude(input);
      case "generate_practice":
        return this.executeGeneratePractice(input);
      case "evaluate_answer":
        return this.executeEvaluateAnswer(input);
      case "session_memory_read":
        return this.executeSessionMemoryRead(input);
      case "session_memory_write":
        return this.executeSessionMemoryWrite(input);
      default:
        return {
          trace: {
            toolName: "session_memory_read",
            arguments: input.toolCall.arguments ?? {},
            result: `Ignored unsupported tutor tool call: ${String(input.toolCall.toolName)}`
          }
        };
    }
  }

  private async executeConclude(input: ExecuteTutorToolInput): Promise<ExecuteTutorToolOutput> {
    const farewellMessage = readStringArg(input.toolCall.arguments, "farewellMessage");
    const reason = readStringArg(input.toolCall.arguments, "reason");
    const message =
      farewellMessage?.trim() ||
      `Glad to hear it, ${input.agentInput.studentProfile.name}. ${input.tutorName} is concluding here.`;

    return {
      trace: {
        toolName: "conclude",
        arguments: input.toolCall.arguments,
        result: reason?.trim() ? `Concluded tutor loop. Reason: ${reason.trim()}` : "Concluded tutor loop."
      },
      finalResult: {
        result: message,
        conclude: true,
        subtaskCompleted: true,
        confidence: 1,
        suggestedNextStep: "Return control to the orchestrator."
      }
    };
  }

  private async executeGeneratePractice(input: ExecuteTutorToolInput): Promise<ExecuteTutorToolOutput> {
    const topic =
      readStringArg(input.toolCall.arguments, "topic") ||
      readStringArg(input.toolCall.arguments, "focus") ||
      input.agentInput.handoff.userGoal;
    const difficulty = readStringArg(input.toolCall.arguments, "difficulty") || input.agentInput.studentProfile.skillLevel;
    const count = clampNumberArg(input.toolCall.arguments, "count", 3, 1, 5);
    const prompt = [
      "You are a practice generation tool for a tutoring system.",
      "Generate concise practice items only.",
      `Topic: ${topic}`,
      `Difficulty: ${difficulty}`,
      `Count: ${count}`,
      "Return plain text with a numbered list only."
    ].join("\n");
    const result = await llmService.generateText({ prompt });

    return {
      trace: {
        toolName: "generate_practice",
        arguments: input.toolCall.arguments,
        result
      }
    };
  }

  private async executeEvaluateAnswer(input: ExecuteTutorToolInput): Promise<ExecuteTutorToolOutput> {
    const studentAnswer =
      readStringArg(input.toolCall.arguments, "studentAnswer") || input.agentInput.latestStudentMessage;
    const topic =
      readStringArg(input.toolCall.arguments, "topic") || input.agentInput.handoff.userGoal;
    const referenceAnswer = readStringArg(input.toolCall.arguments, "referenceAnswer");
    const rubric = readStringArg(input.toolCall.arguments, "rubric");
    const prompt = [
      "You are an answer-evaluation tool for a tutoring system.",
      "Evaluate the student's answer briefly and concretely.",
      `Topic: ${topic}`,
      `Student answer: ${studentAnswer}`,
      referenceAnswer ? `Reference answer: ${referenceAnswer}` : "",
      rubric ? `Rubric: ${rubric}` : "",
      "Return plain text with three lines:",
      "Assessment: ...",
      "Correctness: ...",
      "Feedback: ..."
    ]
      .filter(Boolean)
      .join("\n");
    const result = await llmService.generateText({ prompt });

    return {
      trace: {
        toolName: "evaluate_answer",
        arguments: input.toolCall.arguments,
        result
      }
    };
  }

  private async executeSessionMemoryRead(input: ExecuteTutorToolInput): Promise<ExecuteTutorToolOutput> {
    const limit = clampNumberArg(input.toolCall.arguments, "limit", 3, 1, 10);
    const kind = readMemoryKind(input.toolCall.arguments);
    const session = await appRepository.getSessionById(input.agentInput.sessionId);
    const memory = await appRepository.listMemoryByStudentId(input.agentInput.studentProfile.id);
    const filteredMemory = kind ? memory.filter((entry) => entry.kind === kind) : memory;
    const snippets = filteredMemory.slice(0, limit).map((entry) => `- [${entry.kind}] ${entry.content}`);
    const result = [
      `Current topic: ${session?.currentTopic ?? input.agentInput.handoff.userGoal}`,
      `Current goal: ${session?.currentGoal ?? input.agentInput.handoff.currentSubtask}`,
      snippets.length > 0 ? `Recent memory:\n${snippets.join("\n")}` : "Recent memory:\n- none"
    ].join("\n");

    return {
      trace: {
        toolName: "session_memory_read",
        arguments: input.toolCall.arguments,
        result
      }
    };
  }

  private async executeSessionMemoryWrite(input: ExecuteTutorToolInput): Promise<ExecuteTutorToolOutput> {
    const content = readStringArg(input.toolCall.arguments, "content")?.trim();
    if (!content) {
      return {
        trace: {
          toolName: "session_memory_write",
          arguments: input.toolCall.arguments,
          result: "Skipped memory write because no content was provided."
        }
      };
    }

    const kind = readMemoryKind(input.toolCall.arguments) ?? "summary";
    await appRepository.appendMemory({
      id: crypto.randomUUID(),
      studentId: input.agentInput.studentProfile.id,
      sessionId: input.agentInput.sessionId,
      kind,
      content,
      createdAt: new Date().toISOString()
    });

    return {
      trace: {
        toolName: "session_memory_write",
        arguments: input.toolCall.arguments,
        result: `Stored ${kind} memory: ${content}`
      }
    };
  }
}

function readStringArg(argumentsObject: Record<string, unknown>, key: string): string | undefined {
  const value = argumentsObject[key];
  return typeof value === "string" ? value : undefined;
}

function clampNumberArg(
  argumentsObject: Record<string, unknown>,
  key: string,
  fallback: number,
  min: number,
  max: number
): number {
  const value = argumentsObject[key];
  if (typeof value !== "number" || Number.isNaN(value)) {
    return fallback;
  }

  return Math.max(min, Math.min(max, Math.round(value)));
}

function readMemoryKind(argumentsObject: Record<string, unknown>): MemoryKind | undefined {
  const value = argumentsObject.kind;
  return value === "preference" || value === "progress" || value === "summary" ? value : undefined;
}

export const tutorToolService = new TutorToolService();
