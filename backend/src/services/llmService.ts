import { setTimeout as delay } from "node:timers/promises";

import { env } from "../utils/env.js";
import { serviceUnavailable } from "../utils/errors.js";
import { logger } from "../utils/logger.js";
import { printUsage, type OpenAiUsage } from "../utils/openAiUsage.js";

export type LlmProvider = "mock" | "openai" | "anthropic" | "local";

interface GenerateTextInput {
  provider?: string;
  prompt: string;
}

interface GenerateJsonInput<TValue> extends GenerateTextInput {}

interface ProviderAdapter {
  generateText(prompt: string): Promise<string>;
}

class MockProviderAdapter implements ProviderAdapter {
  async generateText(prompt: string): Promise<string> {
    await delay(40);

    if (prompt.includes("You are the user-facing orchestrator agent for a multi-tutor tutoring system.")) {
      return buildMockOrchestratorDecision(prompt);
    }

    if (prompt.includes("You are a specialist tutor tool inside a multi-agent tutoring system.")) {
      return buildMockTutorToolResult(prompt);
    }

    if (prompt.includes("You are a practice generation tool for a tutoring system.")) {
      const topic = extractPromptField(prompt, "Topic") ?? "the current topic";
      const count = Number(extractPromptField(prompt, "Count") ?? "3");
      return Array.from({ length: Math.max(1, Math.min(count, 5)) }, (_, index) => `${index + 1}. Practice item on ${topic}`)
        .join("\n");
    }

    if (prompt.includes("You are an answer-evaluation tool for a tutoring system.")) {
      return [
        "Assessment: Partially correct.",
        "Correctness: The answer shows some understanding but is missing precision.",
        "Feedback: Clarify the core idea and support it with one concrete example."
      ].join("\n");
    }

    const latestMessageLine = prompt
      .split("\n")
      .find((line) => line.startsWith("Latest student message:"));

    const studentMessage = latestMessageLine?.replace("Latest student message:", "").trim() || "the current topic";
    return `Mock provider guidance about ${studentMessage}. Continue helping the student with the current goal.`;
  }
}

class OpenAiProviderAdapter implements ProviderAdapter {
  async generateText(prompt: string): Promise<string> {
    if (!env.openAiApiKey) {
      throw serviceUnavailable(
        "OPENAI_API_KEY is required to use the OpenAI provider. Restart the backend after updating backend/.env."
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), env.requestTimeoutMs);
    const startedAt = Date.now();
    const promptPreview = prompt.replace(/\s+/g, " ").slice(0, 180);

    try {
      logger.info("calling OpenAI Responses API", {
        model: env.openAiModel,
        provider: "openai",
        timeoutMs: env.requestTimeoutMs,
        promptLengthChars: prompt.length,
        promptPreview
      });

      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.openAiApiKey}`
        },
        body: JSON.stringify({
          model: env.openAiModel,
          input: prompt,
          reasoning: {
            effort: "low",
            summary: "auto"
          }
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => null)) as
          | {
              error?: {
                message?: string;
                type?: string;
                code?: string;
              };
            }
          | null;

        const upstreamMessage =
          errorBody?.error?.message ??
          errorBody?.error?.code ??
          `OpenAI request failed with status ${response.status}.`;

        logger.error("OpenAI request failed", {
          status: response.status,
          statusText: response.statusText,
          message: upstreamMessage,
          type: errorBody?.error?.type,
          code: errorBody?.error?.code,
          durationMs: Date.now() - startedAt,
          promptLengthChars: prompt.length
        });

        throw serviceUnavailable(`OpenAI request failed with status ${response.status}: ${upstreamMessage}`);
      }

      const body = (await response.json()) as {
        status?: string;
        incomplete_details?: {
          reason?: string;
        };
        output_text?: string;
        usage?: OpenAiUsage;
        output?: Array<{
          type?: string;
          role?: string;
          content?: Array<{
            type?: string;
            text?: string;
            value?: string;
          }>;
        }>;
      };

      if (body.usage) {
        printUsage(env.openAiModel, body.usage);
      }

      logger.info("OpenAI response received", {
        model: env.openAiModel,
        status: body.status ?? "unknown",
        durationMs: Date.now() - startedAt,
        outputItemCount: body.output?.length ?? 0,
        outputTypes: body.output?.map((item) => item.type ?? "unknown") ?? []
      });

      const outputText =
        body.output_text?.trim() ??
        body.output
          ?.flatMap((item) => item.content ?? [])
          .filter(
            (contentItem) =>
              (contentItem.type === "output_text" || contentItem.type === "text") &&
              (typeof contentItem.text === "string" || typeof contentItem.value === "string")
          )
          .map((contentItem) => (contentItem.text ?? contentItem.value ?? "").trim())
          .filter(Boolean)
          .join("\n")
          .trim();

      if (!outputText) {
        if (body.status === "incomplete" && body.incomplete_details?.reason === "max_output_tokens") {
          logger.error("OpenAI response ran out of tokens before producing visible output", {
            model: env.openAiModel,
            durationMs: Date.now() - startedAt
          });
        }

        logger.error("OpenAI response did not include output_text", {
          model: env.openAiModel,
          status: body.status ?? "unknown",
          incompleteReason: body.incomplete_details?.reason ?? null,
          durationMs: Date.now() - startedAt,
          outputItemCount: body.output?.length ?? 0,
          outputTypes: body.output?.map((item) => item.type ?? "unknown") ?? [],
          contentTypes:
            body.output?.flatMap((item) => (item.content ?? []).map((contentItem) => contentItem.type ?? "unknown")) ??
            []
        });
        return "The model returned an empty response.";
      }

      return outputText;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        logger.error("OpenAI request timed out", {
          timeoutMs: env.requestTimeoutMs,
          model: env.openAiModel,
          durationMs: Date.now() - startedAt,
          promptLengthChars: prompt.length,
          promptPreview
        });
        throw serviceUnavailable(`OpenAI request timed out after ${env.requestTimeoutMs}ms.`);
      }

      logger.error("OpenAI request threw an unexpected error", {
        model: env.openAiModel,
        durationMs: Date.now() - startedAt,
        message: error instanceof Error ? error.message : "Unknown error",
        name: error instanceof Error ? error.name : "UnknownError"
      });

      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
}

class StubProviderAdapter implements ProviderAdapter {
  constructor(private readonly providerName: string) {}

  async generateText(): Promise<string> {
    return `${this.providerName} adapter stub. Configure this provider when you are ready to expand beyond the initial implementation.`;
  }
}

class LlmService {
  private readonly adapters: Record<LlmProvider, ProviderAdapter> = {
    mock: new MockProviderAdapter(),
    openai: new OpenAiProviderAdapter(),
    anthropic: new StubProviderAdapter("Anthropic"),
    local: new StubProviderAdapter("Local model")
  };

  async generateText(input: GenerateTextInput): Promise<string> {
    const provider = (input.provider ?? env.defaultLlmProvider) as LlmProvider;
    const adapter = this.adapters[provider] ?? this.adapters.mock;
    return adapter.generateText(input.prompt);
  }

  async generateJson<TValue>(input: GenerateJsonInput<TValue>): Promise<TValue> {
    const text = await this.generateText(input);
    return parseJsonResponse<TValue>(text);
  }
}

export const llmService = new LlmService();

function parseJsonResponse<TValue>(text: string): TValue {
  const trimmed = text.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const extractedJson = extractJsonObject(fencedMatch?.[1]?.trim() ?? trimmed);
  const candidates = buildJsonCandidates(extractedJson);

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate) as TValue;
    } catch {
      continue;
    }
  }

  logger.error("Failed to parse JSON response from LLM", {
    preview: extractedJson.slice(0, 400),
    candidatesTried: candidates.length
  });
  throw serviceUnavailable("The model returned an invalid structured response.");
}

function buildJsonCandidates(jsonText: string): string[] {
  const normalized = jsonText.replace(/\r\n/g, "\n").trim();
  const withoutTrailingCommas = normalized.replace(/,\s*([}\]])/g, "$1");
  const withoutComments = withoutTrailingCommas.replace(/^\s*\/\/.*$/gm, "");

  return Array.from(
    new Set([
      normalized,
      withoutTrailingCommas,
      withoutComments,
      withoutComments.replace(/,\s*([}\]])/g, "$1")
    ].filter(Boolean))
  );
}

function buildMockOrchestratorDecision(prompt: string): string {
  const latestMessage = extractPromptField(prompt, "Latest user message") ?? "Help me learn";
  const activeTutor = extractPromptField(prompt, "Active tutor") ?? "none";
  const normalized = latestMessage.toLowerCase().trim();

  if (activeTutor !== "none" && /\b(conclude|wrap up|hand back)\b/i.test(latestMessage)) {
    return JSON.stringify({
      action: "conclude",
      reasoning: "The user explicitly asked to conclude the active tutor loop.",
      userGoal: "End the active tutor loop.",
      currentSubtask: "Return the baton to the orchestrator.",
      responseToUser: "I am back in control of the conversation."
    });
  }

  if (/^(hi|hello|hey)\b/.test(normalized) && normalized.split(/\s+/).length <= 3) {
    return JSON.stringify({
      action: "respond_directly",
      reasoning: "A short greeting is best handled directly by the orchestrator.",
      userGoal: "Start the conversation.",
      currentSubtask: "Invite the user to share a learning goal.",
      responseToUser: "I’m here. Tell me what you want to learn, and I’ll either help directly or call the right tutor."
    });
  }

  if (/\b(can i ask|which tutor|who should|what can|how do i use|who is best)\b/.test(normalized)) {
    return JSON.stringify({
      action: "respond_directly",
      reasoning: "Meta questions about using the tutoring system should stay with the orchestrator.",
      userGoal: "Understand how to use the tutoring system.",
      currentSubtask: "Explain how tutor delegation works.",
      responseToUser:
        "Ask in plain language and I’ll decide whether to answer directly or hand the baton to Minerva, Socrates, or Coach."
    });
  }

  const selectedTutor = inferMockTutor(latestMessage);
  const cleanedTopic = cleanMockTopic(latestMessage);

  return JSON.stringify({
    action: "call_tutor",
    reasoning: "A specialist tutor is the best next step for this request.",
    userGoal: `Help the student with ${cleanedTopic}.`,
    currentSubtask: buildMockSubtask(selectedTutor, cleanedTopic),
    selectedTutor,
    handoff: {
      userGoal: `Help the student with ${cleanedTopic}.`,
      currentSubtask: buildMockSubtask(selectedTutor, cleanedTopic),
      relevantContext: "Treat this as the current focus of the conversation.",
      constraints: buildMockConstraints(selectedTutor),
      desiredOutput: buildMockDesiredOutput(selectedTutor),
      preferredTutor: selectedTutor
    }
  });
}

function buildMockTutorToolResult(prompt: string): string {
  const tutorType = extractPromptField(prompt, "Tutor type") ?? "concept-tutor";
  const latestMessage = extractPromptField(prompt, "Latest student message") ?? "the current topic";
  const currentSubtask = extractPromptField(prompt, "Current subtask") ?? "Help with the current topic.";
  const normalizedMessage = latestMessage.toLowerCase();

  if (tutorType === "socratic-tutor") {
    return JSON.stringify({
      result: `Let’s reason through this together. Start with this question: what do you already think about ${cleanMockTopic(
        latestMessage
      )}? Then tell me your first answer and I’ll guide the next step.`,
      conclude: false,
      subtaskCompleted: false,
      confidence: 0.85,
      suggestedNextStep: "Wait for the student's answer and continue the guided dialogue.",
      recommendedFollowupTutor: "socratic-tutor"
    });
  }

  if (tutorType === "practice-coach") {
    return JSON.stringify({
      result: `Here is one focused practice step on ${cleanMockTopic(
        latestMessage
      )}: try one short problem, show your work, and I’ll check it with you.`,
      conclude: true,
      subtaskCompleted: true,
      confidence: 0.82,
      suggestedNextStep: "See whether the student wants another drill.",
      recommendedFollowupTutor: "practice-coach"
    });
  }

  return JSON.stringify({
    result: `Here is a clear explanation of ${cleanMockTopic(
      latestMessage
    )}: ${currentSubtask}. I’ll keep it direct and include one concrete example.`,
    conclude: !/\b(thank|thanks)\b/.test(normalizedMessage),
    subtaskCompleted: !/\b(thank|thanks)\b/.test(normalizedMessage),
    confidence: 0.84,
    suggestedNextStep: "Check whether the student wants a follow-up explanation or guided practice.",
    recommendedFollowupTutor: "concept-tutor"
  });
}

function extractPromptField(prompt: string, label: string): string | undefined {
  const line = prompt
    .split("\n")
    .find((currentLine) => currentLine.startsWith(`${label}:`));

  return line?.slice(label.length + 1).trim();
}

function inferMockTutor(message: string): "concept-tutor" | "socratic-tutor" | "practice-coach" {
  const normalized = message.toLowerCase();

  if (normalized.includes("minerva") || normalized.includes("concept tutor")) {
    return "concept-tutor";
  }

  if (
    normalized.includes("socrates") ||
    normalized.includes("socratic tutor") ||
    /\b(why|how|guide|hint|walk me through|reason through)\b/.test(normalized)
  ) {
    return "socratic-tutor";
  }

  if (
    normalized.includes("coach") ||
    normalized.includes("practice coach") ||
    /\b(practice|quiz|drill|exercise|problem)\b/.test(normalized)
  ) {
    return "practice-coach";
  }

  return "concept-tutor";
}

function cleanMockTopic(message: string): string {
  const cleaned = message
    .replace(/\b(minerva|socrates|coach|concept tutor|socratic tutor|practice coach)\b[:,]?/gi, " ")
    .replace(
      /\b(please|can you|could you|would you|teach me|help me|walk me through|guide me through|i want to|i want|explain|teach|show me|tell me about|give me|reason through)\b/gi,
      " "
    )
    .replace(/[?!.]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned || "the current topic";
}

function buildMockSubtask(
  tutor: "concept-tutor" | "socratic-tutor" | "practice-coach",
  topic: string
): string {
  if (tutor === "practice-coach") {
    return `Give the student one useful practice step on ${topic}.`;
  }

  if (tutor === "socratic-tutor") {
    return `Guide the student toward understanding ${topic} with questions and hints.`;
  }

  return `Explain ${topic} clearly with one concrete example.`;
}

function buildMockConstraints(tutor: "concept-tutor" | "socratic-tutor" | "practice-coach"): string {
  if (tutor === "practice-coach") {
    return "Keep it manageable and interactive.";
  }

  if (tutor === "socratic-tutor") {
    return "Prefer guided reasoning over direct answer dumps.";
  }

  return "Be direct, beginner-friendly, and concrete.";
}

function buildMockDesiredOutput(tutor: "concept-tutor" | "socratic-tutor" | "practice-coach"): string {
  if (tutor === "practice-coach") {
    return "A short exercise with feedback-oriented next steps.";
  }

  if (tutor === "socratic-tutor") {
    return "A guided question or hint that keeps the student thinking.";
  }

  return "A direct explanation with one clear example.";
}

function extractJsonObject(text: string): string {
  const firstBraceIndex = text.search(/[{\[]/);
  if (firstBraceIndex === -1) {
    return text;
  }

  const opening = text[firstBraceIndex];
  const closing = opening === "{" ? "}" : "]";
  let depth = 0;
  let inString = false;
  let escaping = false;

  for (let index = firstBraceIndex; index < text.length; index += 1) {
    const character = text[index];

    if (escaping) {
      escaping = false;
      continue;
    }

    if (character === "\\") {
      escaping = true;
      continue;
    }

    if (character === "\"") {
      inString = !inString;
      continue;
    }

    if (inString) {
      continue;
    }

    if (character === opening) {
      depth += 1;
      continue;
    }

    if (character === closing) {
      depth -= 1;
      if (depth === 0) {
        return text.slice(firstBraceIndex, index + 1);
      }
    }
  }

  return text.slice(firstBraceIndex);
}
