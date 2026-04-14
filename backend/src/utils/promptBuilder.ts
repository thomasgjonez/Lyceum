import type {
  ChatMessage,
  StudentProfile,
  TutorToolExecution,
  TutorType
} from "../types/domain.js";
import type { TutorAgentDefinition } from "../types/tutor.js";

interface BuildPromptInput {
  tutorType: TutorType;
  studentProfile: StudentProfile;
  latestStudentMessage: string;
  recentMessages: ChatMessage[];
  handoff: import("../types/domain.js").TutorToolHandoff;
  definition: TutorAgentDefinition;
  toolTrace?: TutorToolExecution[];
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
  const toolTrace = (input.toolTrace ?? [])
    .map(
      (entry, index) =>
        `${index + 1}. ${entry.toolName}\nArguments: ${JSON.stringify(entry.arguments)}\nResult: ${entry.result}`
    )
    .join("\n\n");

  return [
    "You are a specialist tutor tool inside a multi-agent tutoring system.",
    "Return JSON only.",
    "Stay in character for your tutor role and solve only the current subtask.",
    "Do not restart the whole conversation or repeat the user's raw command.",
    "Use the structured handoff to decide what to return.",
    "You may either return a final tutor response or request exactly one tool call.",
    "If a tool would materially help, set toolCall and keep the final tutoring answer brief until the tool result is available.",
    "Use the conclude tool when the current subtask is complete and you are ready to hand the baton back to the orchestrator.",
    "If the student asks for an explanation, do more than give a bare definition when appropriate: explain the core idea, give one concrete example, and offer one deeper takeaway or connection.",
    "If the student says they understand, they are done, they have it now, or they want to stop, you should usually conclude.",
    "If conclude is true, result must be a short closing message only.",
    "If conclude is true, do not ask follow-up questions, do not offer another exercise, and do not suggest a new branch of work.",
    "If conclude is true, briefly acknowledge progress, say goodbye in your tutor voice, and hand the baton back cleanly.",
    "Available tools:",
    [
      "- conclude: end the tutor loop and hand the baton back. Arguments: farewellMessage?, reason?",
      "- generate_practice: create practice items. Arguments: topic?, focus?, difficulty?, count?",
      "- evaluate_answer: assess the student's answer. Arguments: studentAnswer?, topic?, referenceAnswer?, rubric?",
      "- session_memory_read: inspect session and memory context. Arguments: kind?, limit?",
      "- session_memory_write: store a memory note. Arguments: kind?, content"
    ].join("\n"),
    "Use this exact JSON schema:",
    JSON.stringify(
      {
        result: "user-facing tutor message",
        conclude: false,
        subtaskCompleted: false,
        confidence: 0.85,
        suggestedNextStep: "what the orchestrator should consider next",
        recommendedFollowupTutor: "concept-tutor | socratic-tutor | practice-coach | null",
        toolCall: {
          toolName: "conclude | generate_practice | evaluate_answer | session_memory_read | session_memory_write",
          arguments: {}
        }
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
    `Voice summary: ${input.definition.voiceProfile.summary}`,
    `Tone rules: ${input.definition.voiceProfile.toneRules.join(" | ")}`,
    `Stylistic habits: ${input.definition.voiceProfile.stylisticHabits.join(" | ")}`,
    `Output format rules: ${input.definition.voiceProfile.outputFormatRules.join(" | ")}`,
    `Forbidden phrases: ${input.definition.voiceProfile.forbiddenPhrases.join(" | ")}`,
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
    `Prior tool results: ${toolTrace || "None."}`,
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
