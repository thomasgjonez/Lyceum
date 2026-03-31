import { studentProfiles } from "./mockData.js";
import type { OnboardingRequestBody, StudentProfile } from "../types/domain.js";

class StudentProfileModel {
  getById(studentId: string): StudentProfile | undefined {
    return studentProfiles.get(studentId);
  }

  createOrUpdate(input: OnboardingRequestBody): StudentProfile {
    const existingEntry = [...studentProfiles.values()].find((profile) => profile.email === input.email);
    const now = new Date().toISOString();

    const profile: StudentProfile = {
      id: existingEntry?.id ?? crypto.randomUUID(),
      name: input.name,
      email: input.email,
      goals: input.goals,
      skillLevel: input.skillLevel,
      learningStyle: input.learningStyle,
      createdAt: existingEntry?.createdAt ?? now,
      updatedAt: now
    };

    studentProfiles.set(profile.id, profile);
    return profile;
  }
}

export const studentProfileModel = new StudentProfileModel();

