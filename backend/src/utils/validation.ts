import {
  LEARNING_STYLES,
  PACING_PREFERENCES,
  SKILL_LEVELS,
  TUTOR_TYPES
} from "../../../shared/src/contracts.js";
import type {
  ChatResponseData,
  ChatRequestBody,
  CreateSessionRequestBody,
  LoginRequestBody,
  OnboardingRequestBody,
  OnboardingResponseData,
  SignupRequestBody,
  StudentProfileResponseData
} from "../types/api.js";
import type { StudentProfile } from "../types/domain.js";
import { badRequest } from "./errors.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readTrimmedString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw badRequest(`Invalid request body. ${fieldName} is required.`, [fieldName]);
  }

  return value.trim();
}

function readOptionalTrimmedString(value: unknown, fieldName: string): string | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (typeof value !== "string" || !value.trim()) {
    throw badRequest(`Invalid request body. ${fieldName} must be a non-empty string.`, [fieldName]);
  }

  return value.trim();
}

function readStringList(value: unknown, fieldName: string): string[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw badRequest(`Invalid request body. ${fieldName} must contain at least one item.`, [fieldName]);
  }

  const normalized = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);

  if (normalized.length === 0) {
    throw badRequest(`Invalid request body. ${fieldName} must contain non-empty values.`, [fieldName]);
  }

  return normalized;
}

function readEnumValue<TValue extends string>(
  value: unknown,
  fieldName: string,
  allowedValues: readonly TValue[]
): TValue {
  if (typeof value !== "string" || !allowedValues.includes(value as TValue)) {
    throw badRequest(
      `Invalid request body. ${fieldName} must be one of: ${allowedValues.join(", ")}.`,
      [fieldName]
    );
  }

  return value as TValue;
}

export function validateChatRequestBody(input: unknown): ChatRequestBody {
  if (!isRecord(input)) {
    throw badRequest("Invalid request body.", ["studentId", "sessionId", "message"]);
  }

  return {
    studentId: readTrimmedString(input.studentId, "studentId"),
    sessionId: readTrimmedString(input.sessionId, "sessionId"),
    message: readTrimmedString(input.message, "message")
  };
}

export function validateCreateSessionRequestBody(input: unknown): CreateSessionRequestBody {
  if (!isRecord(input)) {
    throw badRequest("Invalid request body.", ["studentId", "topic"]);
  }

  return {
    studentId: readTrimmedString(input.studentId, "studentId"),
    topic: readOptionalTrimmedString(input.topic, "topic")
  };
}

export function validateOnboardingRequestBody(input: unknown): OnboardingRequestBody {
  if (!isRecord(input)) {
    throw badRequest(
      "Invalid request body.",
      ["name", "goals", "skillLevel", "learningStyle", "subjectFocus", "pacingPreference"]
    );
  }

  return {
    name: readTrimmedString(input.name, "name"),
    email: readOptionalTrimmedString(input.email, "email"),
    goals: readStringList(input.goals, "goals"),
    skillLevel: readEnumValue(input.skillLevel, "skillLevel", SKILL_LEVELS),
    learningStyle: readEnumValue(input.learningStyle, "learningStyle", LEARNING_STYLES),
    subjectFocus: readStringList(input.subjectFocus, "subjectFocus"),
    pacingPreference: readEnumValue(input.pacingPreference, "pacingPreference", PACING_PREFERENCES)
  };
}

export function validateSignupRequestBody(input: unknown): SignupRequestBody {
  if (!isRecord(input)) {
    throw badRequest("Invalid request body.", ["name", "email", "password"]);
  }

  const email = readTrimmedString(input.email, "email").toLowerCase();
  const password = readTrimmedString(input.password, "password");

  if (password.length < 8) {
    throw badRequest("Password must contain at least 8 characters.", ["password"]);
  }

  return {
    name: readTrimmedString(input.name, "name"),
    email,
    password
  };
}

export function validateLoginRequestBody(input: unknown): LoginRequestBody {
  if (!isRecord(input)) {
    throw badRequest("Invalid request body.", ["email", "password"]);
  }

  return {
    email: readTrimmedString(input.email, "email").toLowerCase(),
    password: readTrimmedString(input.password, "password")
  };
}

export function validateStudentIdParam(input: unknown): string {
  return readTrimmedString(input, "studentId");
}

export function validateSessionIdParam(input: unknown): string {
  return readTrimmedString(input, "sessionId");
}

export function assertValidStudentProfile(profile: StudentProfile): StudentProfile {
  if (
    !profile.id ||
    !profile.userId ||
    !profile.name ||
    profile.goals.length === 0 ||
    profile.subjectFocus.length === 0
  ) {
    throw badRequest("Profile data is incomplete.", ["profile"]);
  }

  return profile;
}

export function assertValidOnboardingResponseData(
  input: OnboardingResponseData
): OnboardingResponseData {
  return {
    profile: assertValidStudentProfile(input.profile)
  };
}

export function assertValidStudentProfileResponseData(
  input: StudentProfileResponseData
): StudentProfileResponseData {
  return {
    profile: assertValidStudentProfile(input.profile)
  };
}

export function assertValidChatResponseData(input: ChatResponseData): ChatResponseData {
  if (input.orchestratorPlan.selectedTutor && !TUTOR_TYPES.includes(input.orchestratorPlan.selectedTutor)) {
    throw badRequest("Chat response contains an invalid tutor selection.", ["orchestratorPlan.selectedTutor"]);
  }

  if (!input.orchestratorPlan.currentSubtask.trim()) {
    throw badRequest("Chat response current subtask cannot be empty.", ["orchestratorPlan.currentSubtask"]);
  }

  if (!input.orchestratorPlan.userGoal.trim()) {
    throw badRequest("Chat response user goal cannot be empty.", ["orchestratorPlan.userGoal"]);
  }

  if (
    input.orchestratorPlan.action === "call_tutor" &&
    (!input.orchestratorPlan.selectedTutor || !input.orchestratorPlan.handoff)
  ) {
    throw badRequest(
      "Delegated chat responses must include a selected tutor and handoff.",
      ["orchestratorPlan.selectedTutor", "orchestratorPlan.handoff"]
    );
  }

  if (!input.tutorResponse.message.trim()) {
    throw badRequest("Chat response message cannot be empty.", ["tutorResponse.message"]);
  }

  if (!input.tutorResponse.rationale.trim()) {
    throw badRequest("Chat response rationale cannot be empty.", ["tutorResponse.rationale"]);
  }

  return input;
}
