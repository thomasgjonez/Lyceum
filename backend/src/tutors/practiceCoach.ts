import type { TutorResponse } from "../types/domain.js";
import type { GenerateTutorAgentInput } from "../types/tutor.js";
import { tutorAgentDefinitions } from "./definitions.js";
import { BaseTutorAgent } from "./baseTutorAgent.js";

export class PracticeCoachAgent extends BaseTutorAgent {
  constructor() {
    super(tutorAgentDefinitions["practice-coach"]);
  }

  async generateResponse(input: GenerateTutorAgentInput): Promise<TutorResponse> {
    const toolResult = await this.generateToolResult(input);

    return this.buildSharedResponse(
      input,
      {
        intro: [],
        rationale: "Practice coach was selected because the best next step is applied work and repetition.",
        suggestedNextStep: "Prompt the student for a worked attempt, then give feedback."
      },
      toolResult
    );
  }
}

export const practiceCoachAgent = new PracticeCoachAgent();
