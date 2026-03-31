import type { TutorResponse } from "../types/domain.js";
import type { GenerateTutorAgentInput } from "../types/tutor.js";

class SocraticTutorAgent {
  async generateResponse(input: GenerateTutorAgentInput): Promise<TutorResponse> {
    return {
      tutorType: "socratic-tutor",
      message: `SocraticTutorAgent placeholder: ask guiding questions about "${input.studentMessage}" instead of giving the answer directly.`,
      suggestedNextStep: "Add a Socratic questioning strategy and guardrails for hint depth."
    };
  }
}

export const socraticTutorAgent = new SocraticTutorAgent();

