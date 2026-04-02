import { LEARNING_STYLES, SKILL_LEVELS, TUTOR_TYPES } from "../../../shared/src/contracts.js";
import type {
  ChatResponseData,
  ChatRequestBody,
  OnboardingRequestBody,
  OnboardingResponseData,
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

  if (typeof value !== "string") {
    throw badRequest(`Invalid request body. ${fieldName} must be a string.`, [fieldName]);
  }

  return value.trim();
}

function readGoals(value: unknown): string[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw badRequest("Invalid request body. goals must contain at least one item.", ["goals"]);
  }

  const normalizedGoals = value
    .filter((goal): goal is string => typeof goal === "string")
    .map((goal) => goal.trim())
    .filter(Boolean);

  if (normalizedGoals.length === 0) {
    throw badRequest("Invalid request body. goals must contain non-empty values.", ["goals"]);
  }

  return normalizedGoals;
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

export function validateOnboardingRequestBody(input: unknown): OnboardingRequestBody {
  if (!isRecord(input)) {
    throw badRequest("Invalid request body.", ["name", "goals", "skillLevel", "learningStyle"]);
  }

  return {
    name: readTrimmedString(input.name, "name"),
    email: readOptionalTrimmedString(input.email, "email"),
    goals: readGoals(input.goals),
    skillLevel: readEnumValue(input.skillLevel, "skillLevel", SKILL_LEVELS),
    learningStyle: readEnumValue(input.learningStyle, "learningStyle", LEARNING_STYLES)
  };
}

export function validateStudentIdParam(input: unknown): string {
  return readTrimmedString(input, "studentId");
}

export function assertValidStudentProfile(profile: StudentProfile): StudentProfile {
  if (!profile.id || !profile.name || profile.goals.length === 0) {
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
  if (!TUTOR_TYPES.includes(input.decision.tutorType)) {
    throw badRequest("Chat response contains an invalid tutor decision.", ["decision.tutorType"]);
  }

  if (!input.response.message.trim()) {
    throw badRequest("Chat response message cannot be empty.", ["response.message"]);
  }

  return input;
}
