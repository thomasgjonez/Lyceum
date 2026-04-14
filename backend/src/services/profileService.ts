import type {
  DashboardResponseData,
  OnboardingRequestBody,
  StudentProfileResponseData
} from "../types/api.js";
import type { DashboardSummary, StudentProfile } from "../types/domain.js";
import { appRepository } from "../repositories/appRepository.js";
import { forbidden, notFound } from "../utils/errors.js";

class ProfileService {
  async ensureProfile(userId: string, defaults?: { name?: string; email?: string }): Promise<StudentProfile> {
    const existingProfile = await appRepository.getProfileByUserId(userId);
    if (existingProfile) {
      return existingProfile;
    }

    const now = new Date().toISOString();
    const profile: StudentProfile = {
      id: crypto.randomUUID(),
      userId,
      name: defaults?.name ?? "Student",
      email: defaults?.email,
      goals: ["Build stronger understanding through tutoring conversations."],
      skillLevel: "beginner",
      learningStyle: "mixed",
      subjectFocus: ["General learning"],
      pacingPreference: "guided",
      createdAt: now,
      updatedAt: now
    };

    await appRepository.saveProfile(profile);
    return profile;
  }

  async saveProfile(userId: string, input: OnboardingRequestBody): Promise<StudentProfileResponseData> {
    const existingProfile = await appRepository.getProfileByUserId(userId);
    const now = new Date().toISOString();

    const profile: StudentProfile = {
      id: existingProfile?.id ?? crypto.randomUUID(),
      userId,
      name: input.name,
      email: input.email,
      goals: input.goals,
      skillLevel: input.skillLevel,
      learningStyle: input.learningStyle,
      subjectFocus: input.subjectFocus,
      pacingPreference: input.pacingPreference,
      createdAt: existingProfile?.createdAt ?? now,
      updatedAt: now
    };

    await appRepository.saveProfile(profile);

    return {
      profile
    };
  }

  async getProfile(userId: string, studentId: string): Promise<StudentProfileResponseData> {
    const profile = await appRepository.getProfileById(studentId);
    if (!profile) {
      throw notFound("Student profile not found.");
    }

    if (profile.userId !== userId) {
      throw forbidden();
    }

    return { profile };
  }

  async getMyProfile(userId: string): Promise<StudentProfileResponseData> {
    const profile = await this.ensureProfile(userId);
    return { profile };
  }

  async getDashboard(userId: string, studentId: string): Promise<DashboardResponseData> {
    const profileResponse = await this.getProfile(userId, studentId);
    const [recentSessions, recentMemory] = await Promise.all([
      appRepository.listSessionsByStudentId(studentId),
      appRepository.listMemoryByStudentId(studentId)
    ]);

    const summary = this.buildSummary(profileResponse.profile, recentSessions);

    return {
      profile: profileResponse.profile,
      recentSessions: recentSessions.slice(0, 5),
      recentMemory: recentMemory.slice(0, 5),
      summary
    };
  }

  private buildSummary(profile: StudentProfile, sessions: Awaited<ReturnType<typeof appRepository.listSessionsByStudentId>>): DashboardSummary {
    const totalMessages = sessions.reduce((total, session) => total + session.messages.length, 0);
    const latestSession = sessions[0];

    return {
      totalSessions: sessions.length,
      totalMessages,
      currentTopic: latestSession?.currentTopic ?? profile.subjectFocus[0] ?? "No topic selected",
      recentSummary:
        latestSession?.summary ??
        `Onboarding complete. ${profile.name} is focused on ${profile.subjectFocus.join(", ")}.`,
      progressSignal:
        totalMessages > 6
          ? "The student is building steady repetition across recent sessions."
          : "The student is still early in the practice cycle. More turns will improve signal quality."
    };
  }
}

export const profileService = new ProfileService();
