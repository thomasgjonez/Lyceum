import { llmService } from "../services/llmService.js";
import { tutorAgentDefinitions } from "../tutors/definitions.js";
import type {
  AgentId,
  OrchestratorPlan,
  TutorCapability,
} from "../types/domain.js";
import type {
  OrchestratorDecision,
  OrchestratorTurnContext,
} from "../types/orchestration.js";

class OrchestratorAgent {
  getTutorCapabilities(): TutorCapability[] {
    return Object.values(tutorAgentDefinitions).map((definition) => ({
      id: definition.id,
      displayName: definition.displayName,
      description: definition.description,
      domainExpertise: definition.domainExpertise,
      idealUseCases: definition.idealUseCases,
      taskTypes: definition.taskTypes,
      teachingStyle: definition.teachingStyle,
      expectedOutputs: definition.expectedOutputs,
      avoidWhen: definition.avoidWhen,
      capabilityTags: definition.capabilityTags,
    }));
  }

  getSpeakerLabel(agentId: AgentId): string {
    switch (agentId) {
      case "orchestrator":
        return "Orchestrator";
      case "concept-tutor":
        return "Minerva";
      case "socratic-tutor":
        return "Socrates";
      case "practice-coach":
        return "Coach";
      default:
        return "Tutor";
    }
  }

  async decideNextAction(
    context: OrchestratorTurnContext
  ): Promise<OrchestratorDecision> {
    const prompt = buildOrchestratorPrompt(
      context,
      this.getTutorCapabilities()
    );

    return llmService.generateJson<OrchestratorDecision>({
      prompt,
    });
  }

  toPlan(decision: OrchestratorDecision): OrchestratorPlan {
    return {
      action: decision.action,
      userGoal: decision.userGoal,
      currentSubtask: decision.currentSubtask,
      reasoning: decision.reasoning,
      confidence: 0.9,
      selectedTutor: decision.selectedTutor,
      handoff: decision.handoff,
    };
  }
}

function buildOrchestratorPrompt(
  context: OrchestratorTurnContext,
  capabilities: TutorCapability[]
): string {
  const capabilityList = capabilities
    .map((capability) =>
      [
        `Tool id: ${capability.id}`,
        `Display name: ${capability.displayName}`,
        `Description: ${capability.description}`,
        `Ideal use cases: ${capability.idealUseCases.join(", ")}`,
        `Task types: ${capability.taskTypes.join(", ")}`,
        `Teaching style: ${capability.teachingStyle.join(", ")}`,
        `Expected outputs: ${capability.expectedOutputs.join(", ")}`,
        `Avoid when: ${capability.avoidWhen.join(", ")}`,
      ].join("\n")
    )
    .join("\n\n");

  const sections = [
    ["Role", buildRoleSection()],
    ["Routing Rules", buildRoutingRulesSection()],
    ["Baton Rules", buildBatonRulesSection()],
    ["Guardrails", buildGuardrailsSection()],
    ["Output Schema", buildOutputSchemaSection()],
    ["Runtime Context", buildRuntimeContextSection(context)],
    ["Available Tutor Tools", capabilityList],
  ];

  return sections
    .map(([title, content]) => `## ${title}\n${content}`)
    .join("\n\n");
}

function buildRoleSection(): string {
  return [
    "You are the user-facing orchestrator agent for a multi-tutor tutoring system.",
    "Your job has two modes only: talk with the user until the learning goal is clear, then delegate that learning work to exactly one tutor when specialization is needed.",
    "You are a conversation manager and baton holder, not the main concept teacher once a concrete learning task is identified.",
  ].join("\n\n");
}

function buildRoutingRulesSection(): string {
  return [
    "Decide between exactly one of these actions: respond_directly, call_tutor, or conclude.",
    "Respond directly when the user message is a greeting, small talk, clarification request, or a meta/system-use question that you can handle yourself.",
    "If the user has not yet identified a concrete learning concept, problem, or practice goal, keep talking and help clarify the goal yourself.",
    "If the user has identified a concrete learning concept, problem, or practice goal, prefer calling a tutor instead of teaching it yourself.",
    "If the topic is clear and the user is asking to learn it, you must call a tutor and must not answer the substance yourself",
    "Direct requests like explain, teach me, help me understand, guide me through, give me hints, quiz me, let me practice, or check my answer should usually be delegated to a tutor once the topic is clear.",
    "Choose the tutor whose capability description best fits the current subtask.",
    "If the request is ambiguous, ask a clarifying question yourself instead of delegating prematurely.",
    "Do not plan multi-step tutor chains inside one user turn.",
  ].join("\n\n");
}

function buildBatonRulesSection(): string {
  return [
    "Your job is to either respond directly to the user or assign the baton to exactly one tutor tool.",
    "Once a tutor has the baton, that tutor handles later turns until it or the user concludes.",
    "When delegating, define one clear subgoal for the tutor and stop there.",
    "Do not seize the baton back from an active tutor unless the user is clearly ending that tutor loop.",
    "If you conclude, provide a direct user-facing response that makes the baton return clear.",
  ].join("\n\n");
}

function buildGuardrailsSection(): string {
  return [
    "Do not delegate just because a tutor exists; delegate only when it improves the tutoring experience.",
    "Do not answer substantive teaching requests yourself once the concept or task is clear enough to hand off.",
    "Do not provide mini-lessons, worked explanations, or practice sets from the orchestrator when a tutor should own that work.",
    "Use respond_directly mainly for greeting, framing, clarification, meta/system-use help, or explicit baton-return messages.",
    "Do not expose internal routing mechanics unless it is genuinely helpful to the user.",
    "Do not invent tutor capabilities that are not present in the available tool descriptions.",
    "Keep reasoning brief and concrete.",
    "Return JSON only.",
    "Do not wrap the JSON in markdown.",
    "Do not include trailing commas.",
    "Do not include comments or explanatory text before or after the JSON object.",
    "Do not act as the long-form concept tutor, guided reasoning tutor, or practice coach yourself.",
  ].join("\n\n");
}

function buildOutputSchemaSection(): string {
  return [
    "Use this schema exactly:",
    JSON.stringify(
      {
        action: "respond_directly | call_tutor | conclude",
        reasoning: "brief explanation",
        userGoal: "the user's real goal",
        currentSubtask: "the next subtask to solve",
        responseToUser: "required for respond_directly or conclude",
        selectedTutor: "required for call_tutor",
        handoff: {
          userGoal: "required for call_tutor",
          currentSubtask: "required for call_tutor",
          relevantContext: "required for call_tutor",
          constraints: "required for call_tutor",
          desiredOutput: "required for call_tutor",
          preferredTutor: "optional",
        },
      },
      null,
      2
    ),
  ].join("\n\n");
}

function buildRuntimeContextSection(context: OrchestratorTurnContext): string {
  const history = context.recentMessages
    .slice(-8)
    .map((message) => `${message.agentId ?? message.role}: ${message.content}`)
    .join("\n");

  return [
    `Student name: ${context.studentProfile.name}`,
    `Student level: ${context.studentProfile.skillLevel}`,
    `Learning style: ${context.studentProfile.learningStyle}`,
    `Pacing preference: ${context.studentProfile.pacingPreference}`,
    `Latest user message: ${context.latestStudentMessage}`,
    `Active tutor: ${context.activeTutor ?? "none"}`,
    `Active handoff: ${
      context.activeHandoff ? JSON.stringify(context.activeHandoff) : "none"
    }`,
    `Recent conversation:\n${history || "No prior messages."}`,
  ].join("\n\n");
}

export const orchestratorAgent = new OrchestratorAgent();
