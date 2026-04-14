export const SKILL_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export const LEARNING_STYLES = ["visual", "socratic", "practice", "mixed"] as const;
export const PACING_PREFERENCES = ["guided", "balanced", "accelerated"] as const;
export const TUTOR_TYPES = ["concept-tutor", "socratic-tutor", "practice-coach"] as const;
export const MESSAGE_ROLES = ["student", "assistant", "system"] as const;
export const SESSION_STATUSES = ["active", "completed"] as const;
export const MEMORY_KINDS = ["preference", "progress", "summary"] as const;
export const GOAL_STATUSES = ["pending", "in_progress", "completed"] as const;
export const AGENT_IDS = ["orchestrator", ...TUTOR_TYPES] as const;
export const TUTOR_TOOL_NAMES = [
  "conclude",
  "generate_practice",
  "evaluate_answer",
  "session_memory_read",
  "session_memory_write"
] as const;
export const ORCHESTRATOR_ACTIONS = [
  "respond_directly",
  "call_tutor",
  "conclude"
] as const;

export type SkillLevel = (typeof SKILL_LEVELS)[number];
export type LearningStyle = (typeof LEARNING_STYLES)[number];
export type PacingPreference = (typeof PACING_PREFERENCES)[number];
export type TutorType = (typeof TUTOR_TYPES)[number];
export type MessageRole = (typeof MESSAGE_ROLES)[number];
export type SessionStatus = (typeof SESSION_STATUSES)[number];
export type MemoryKind = (typeof MEMORY_KINDS)[number];
export type GoalStatus = (typeof GOAL_STATUSES)[number];
export type AgentId = (typeof AGENT_IDS)[number];
export type TutorToolName = (typeof TUTOR_TOOL_NAMES)[number];
export type OrchestratorAction = (typeof ORCHESTRATOR_ACTIONS)[number];

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  name: string;
  email?: string;
  goals: string[];
  skillLevel: SkillLevel;
  learningStyle: LearningStyle;
  subjectFocus: string[];
  pacingPreference: PacingPreference;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  studentId: string;
  role: MessageRole;
  content: string;
  agentId?: AgentId;
  tutorType?: TutorType;
  createdAt: string;
}

export interface TutorCapability {
  id: TutorType;
  displayName: string;
  description: string;
  domainExpertise: string[];
  idealUseCases: string[];
  taskTypes: string[];
  teachingStyle: string[];
  expectedOutputs: string[];
  avoidWhen: string[];
  capabilityTags: string[];
}

export interface TutorToolHandoff {
  userGoal: string;
  currentSubtask: string;
  relevantContext: string;
  constraints: string;
  desiredOutput: string;
  preferredTutor?: TutorType;
}

export interface TutorToolCall {
  toolName: TutorToolName;
  arguments: Record<string, unknown>;
}

export interface TutorToolExecution {
  toolName: TutorToolName;
  arguments: Record<string, unknown>;
  result: string;
}

export interface TutorToolResult {
  result: string;
  conclude: boolean;
  subtaskCompleted: boolean;
  confidence: number;
  suggestedNextStep: string;
  recommendedFollowupTutor?: TutorType;
  toolCall?: TutorToolCall;
  toolTrace?: TutorToolExecution[];
}

export interface OrchestratorPlan {
  action: OrchestratorAction;
  userGoal: string;
  currentSubtask: string;
  reasoning: string;
  confidence: number;
  selectedTutor?: TutorType;
  handoff?: TutorToolHandoff;
}

export interface TutorResponse {
  agentId: AgentId;
  tutorType?: TutorType;
  message: string;
  rationale: string;
  goalCompleted: boolean;
  suggestedNextStep?: string;
  toolResult?: TutorToolResult;
  metadata?: Record<string, string | number | boolean>;
}

export interface LearningSession {
  id: string;
  studentId: string;
  userId: string;
  topic: string;
  currentTopic: string;
  messages: ChatMessage[];
  status: SessionStatus;
  summary?: string;
  lastTutorType?: TutorType;
  activeTutor?: TutorType;
  activeSpeaker?: AgentId;
  currentGoal?: string;
  activeHandoff?: TutorToolHandoff;
  goalStatus?: GoalStatus;
  startedAt: string;
  updatedAt: string;
}

export interface MemoryRecord {
  id: string;
  studentId: string;
  sessionId?: string;
  kind: MemoryKind;
  content: string;
  createdAt: string;
}

export interface DashboardSummary {
  totalSessions: number;
  totalMessages: number;
  currentTopic: string;
  recentSummary: string;
  progressSignal: string;
}
