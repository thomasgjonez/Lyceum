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
  const history = context.recentMessages
    .slice(-8)
    .map((message) => `${message.agentId ?? message.role}: ${message.content}`)
    .join("\n");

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

  return [
    "You are the user-facing orchestrator agent for a multi-tutor tutoring system.",
    "Your job is to either respond directly to the user or assign the baton to exactly one tutor tool.",
    "Once a tutor has the baton, that tutor handles later turns until it or the user concludes.",
    "Only delegate when the user's request is clear enough and a specialist tutor would materially help.",
    "If a short greeting, small talk, clarification question, or meta/system-use question can be handled directly, handle it yourself.",
    "Do not delegate just because a tutor exists; delegate only when it improves the tutoring experience.",
    "Do not plan multi-step tutor chains inside one user turn.",
    "Choose the tutor whose capability description best fits the current subtask.",
    "For a handoff, define one clear subgoal for the tutor and stop there.",
    "You may respond directly, call a tutor tool, or conclude the current tutoring loop.",
    "If the user is asking a social or meta/system-use question, answer directly yourself.",
    "Return JSON only.",
    "Do not wrap the JSON in markdown.",
    "Do not include trailing commas.",
    "Do not include comments or explanatory text before or after the JSON object.",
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
    `Available tutor tools:\n${capabilityList}`,
  ].join("\n\n");
}

export const orchestratorAgent = new OrchestratorAgent();
