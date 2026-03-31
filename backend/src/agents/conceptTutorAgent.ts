import type { TutorResponse } from "../types/domain.js";
import type { GenerateTutorAgentInput } from "../types/tutor.js";

class ConceptTutorAgent {
  async generateResponse(input: GenerateTutorAgentInput): Promise<TutorResponse> {
    return {
      tutorType: "concept-tutor",
      message: `ConceptTutorAgent placeholder: explain "${input.studentMessage}" with clear foundations and examples.`,
      suggestedNextStep: "Add a concept explanation prompt template and provider-backed generation."
    };
  }
}

export const conceptTutorAgent = new ConceptTutorAgent();

