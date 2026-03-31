import type {
  ChatMessage,
  OrchestratorDecision,
  StudentProfile,
  TutorType
} from "../types/domain.js";

interface DecideTutorInput {
  studentProfile: StudentProfile;
  message: string;
  recentMessages: ChatMessage[];
}

class OrchestratorAgent {
  async decideTutor(input: DecideTutorInput): Promise<OrchestratorDecision> {
    const normalizedMessage = input.message.toLowerCase();
    const preferredTutor = this.selectTutor(input.studentProfile.learningStyle, normalizedMessage);

    return {
      tutorType: preferredTutor,
      reasoning: "Placeholder heuristic based on learning style and the latest student message.",
      confidence: 0.66
    };
  }

  private selectTutor(learningStyle: StudentProfile["learningStyle"], message: string): TutorType {
    if (message.includes("quiz") || message.includes("practice")) {
      return "practice-coach";
    }

    if (learningStyle === "socratic" || message.includes("why")) {
      return "socratic-tutor";
    }

    if (learningStyle === "practice") {
      return "practice-coach";
    }

    return "concept-tutor";
  }
}

export const orchestratorAgent = new OrchestratorAgent();

