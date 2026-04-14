import type { ChatMessage, StudentProfile, TutorType } from "../types/domain.js";
import type { TutorAgentDefinition } from "../types/tutor.js";

interface BuildPromptInput {
  tutorType: TutorType;
  studentProfile: StudentProfile;
  latestStudentMessage: string;
  recentMessages: ChatMessage[];
  handoff: import("../types/domain.js").TutorToolHandoff;
  definition: TutorAgentDefinition;
}

export function buildTutorPrompt(input: BuildPromptInput): string {
  const history = input.recentMessages
    .slice(-4)
    .map((message) => `${message.agentId ?? message.role}: ${message.content}`)
    .join("\n");
  const relevantProfileContext = buildRelevantProfileContext(
    input.studentProfile,
    input.latestStudentMessage,
    input.handoff.currentSubtask
  );

  return [
    "You are a specialist tutor tool inside a multi-agent tutoring system.",
    "Return JSON only.",
    "Stay in character for your tutor role and solve only the current subtask.",
    "Do not restart the whole conversation or repeat the user's raw command.",
    "Use the structured handoff to decide what to return.",
    "Use this exact JSON schema:",
    JSON.stringify(
      {
        result: "user-facing tutor message",
        conclude: false,
        subtaskCompleted: false,
        confidence: 0.85,
        suggestedNextStep: "what the orchestrator should consider next",
        recommendedFollowupTutor: "concept-tutor | socratic-tutor | practice-coach | null"
      },
      null,
      2
    ),
    `Tutor type: ${input.tutorType}`,
    `Tutor display name: ${input.definition.displayName}`,
    `Capability description: ${input.definition.description}`,
    `Best for: ${input.definition.idealUseCases.join(", ")}`,
    `Task strengths: ${input.definition.taskTypes.join(", ")}`,
    `Avoid use when: ${input.definition.avoidWhen.join(", ")}`,
    `Role: ${input.definition.role}`,
    `Personality: ${input.definition.personality.join(", ")}`,
    `Teaching goal: ${input.definition.teachingGoal}`,
    `User goal: ${input.handoff.userGoal}`,
    `Current subtask: ${input.handoff.currentSubtask}`,
    `Relevant context: ${input.handoff.relevantContext}`,
    `Constraints: ${input.handoff.constraints}`,
    `Desired output: ${input.handoff.desiredOutput}`,
    `Student name: ${input.studentProfile.name}`,
    `Skill level: ${input.studentProfile.skillLevel}`,
    `Learning style: ${input.studentProfile.learningStyle}`,
    `Pacing preference: ${input.studentProfile.pacingPreference}`,
    `Relevant profile context: ${relevantProfileContext}`,
    `Recent conversation: ${history || "No recent messages."}`,
    `Latest student message: ${input.latestStudentMessage}`
  ].join("\n");
}

function buildRelevantProfileContext(
  profile: StudentProfile,
  studentMessage: string,
  assignedGoal: string
): string {
  const haystack = `${studentMessage} ${assignedGoal}`.toLowerCase();
  const relevantSubjects = profile.subjectFocus.filter((subject) =>
    haystack.includes(subject.toLowerCase())
  );
  const relevantGoals = profile.goals.filter((goal) =>
    haystack.includes(goal.toLowerCase())
  );
  const parts = [
    relevantSubjects.length > 0 ? `Subject focus: ${relevantSubjects.join(", ")}` : "",
    relevantGoals.length > 0 ? `Student goals: ${relevantGoals.join(", ")}` : ""
  ].filter(Boolean);

  return parts.join(" | ") || "None. Treat this as a fresh topic unless the recent conversation makes context explicit.";
}
