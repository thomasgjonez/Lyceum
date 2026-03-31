import { conceptTutorAgent } from "../agents/conceptTutorAgent.js";
import { practiceCoachAgent } from "../agents/practiceCoachAgent.js";
import { socraticTutorAgent } from "../agents/socraticTutorAgent.js";
import type {
  OrchestratorDecision,
  StudentProfile,
  ChatMessage,
  TutorResponse
} from "../types/domain.js";

interface GenerateTutorResponseInput {
  decision: OrchestratorDecision;
  studentProfile: StudentProfile;
  sessionId: string;
  studentMessage: string;
  recentMessages: ChatMessage[];
}

class TutorRouterService {
  async generateTutorResponse(input: GenerateTutorResponseInput): Promise<TutorResponse> {
    switch (input.decision.tutorType) {
      case "concept-tutor":
        return conceptTutorAgent.generateResponse(input);
      case "socratic-tutor":
        return socraticTutorAgent.generateResponse(input);
      case "practice-coach":
        return practiceCoachAgent.generateResponse(input);
      default:
        return conceptTutorAgent.generateResponse(input);
    }
  }
}

export const tutorRouterService = new TutorRouterService();

