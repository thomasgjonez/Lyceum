import type { TutorResponse } from "../types/domain.js";
import type { GenerateTutorAgentInput } from "../types/tutor.js";
import { tutorAgentDefinitions } from "./definitions.js";
import { BaseTutorAgent } from "./baseTutorAgent.js";

// Socrates
export class SocraticTutorAgent extends BaseTutorAgent {
  constructor() {
    super(tutorAgentDefinitions["socratic-tutor"]);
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
          "Socratic tutor was selected to guide the student through discovery with questions.",
        suggestedNextStep:
          "Wait for the student’s attempt before revealing more.",
      },
      toolResult
    );
  }
}

export const socraticTutorAgent = new SocraticTutorAgent();
