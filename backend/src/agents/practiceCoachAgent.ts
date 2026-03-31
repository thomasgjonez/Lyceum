import type { TutorResponse } from "../types/domain.js";
import type { GenerateTutorAgentInput } from "../types/tutor.js";

class PracticeCoachAgent {
  async generateResponse(input: GenerateTutorAgentInput): Promise<TutorResponse> {
    return {
      tutorType: "practice-coach",
      message: `PracticeCoachAgent placeholder: generate an exercise based on "${input.studentMessage}" and the current session context.`,
      suggestedNextStep: "Add structured practice generation and grading criteria."
    };
  }
}

export const practiceCoachAgent = new PracticeCoachAgent();

