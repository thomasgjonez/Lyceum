import type { TutorResponse } from "../types/domain.js";
import type { GenerateTutorAgentInput } from "../types/tutor.js";
import { tutorAgentDefinitions } from "./definitions.js";
import { BaseTutorAgent } from "./baseTutorAgent.js";

// This is Minerva
export class ConceptTutorAgent extends BaseTutorAgent {
  constructor() {
    super(tutorAgentDefinitions["concept-tutor"]);
  }

  async generateResponse(
    input: GenerateTutorAgentInput
  ): Promise<TutorResponse> {
    const toolResult = await this.generateToolResult(input);

    return this.buildSharedResponse(
      input,
      {
        intro: [],
        rationale:
          "Concept tutor was selected to provide direct explanation and concept clarification.",
        suggestedNextStep:
          "Ask the student to restate the concept in their own words.",
      },
      toolResult
    );
  }
}

export const conceptTutorAgent = new ConceptTutorAgent();
