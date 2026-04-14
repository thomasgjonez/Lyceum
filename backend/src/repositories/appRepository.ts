import type {
  LearningSession,
  MemoryRecord,
  StudentProfile,
  UserAccount
} from "../types/domain.js";
import { dataStore, type StoredUserRecord } from "./dataStore.js";

class AppRepository {
  async getUserByEmail(email: string): Promise<StoredUserRecord | undefined> {
    const store = await dataStore.readStore();
    return store.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
  }

  async getUserById(userId: string): Promise<StoredUserRecord | undefined> {
    const store = await dataStore.readStore();
    return store.users.find((user) => user.id === userId);
  }

  async saveUser(user: StoredUserRecord): Promise<void> {
    const store = await dataStore.readStore();
    const nextUsers = store.users.filter((entry) => entry.id !== user.id);
    nextUsers.push(user);
    await dataStore.writeStore({ ...store, users: nextUsers });
  }

  async getProfileById(profileId: string): Promise<StudentProfile | undefined> {
    const store = await dataStore.readStore();
    return store.profiles.find((profile) => profile.id === profileId);
  }

  async getProfileByUserId(userId: string): Promise<StudentProfile | undefined> {
    const store = await dataStore.readStore();
    return store.profiles.find((profile) => profile.userId === userId);
  }

  async saveProfile(profile: StudentProfile): Promise<void> {
    const store = await dataStore.readStore();
    const nextProfiles = store.profiles.filter((entry) => entry.id !== profile.id);
    nextProfiles.push(profile);
    await dataStore.writeStore({ ...store, profiles: nextProfiles });
  }

  async getSessionById(sessionId: string): Promise<LearningSession | undefined> {
    const store = await dataStore.readStore();
    return store.sessions.find((session) => session.id === sessionId);
  }

  async listSessionsByStudentId(studentId: string): Promise<LearningSession[]> {
    const store = await dataStore.readStore();
    return store.sessions
      .filter((session) => session.studentId === studentId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  async saveSession(session: LearningSession): Promise<void> {
    const store = await dataStore.readStore();
    const nextSessions = store.sessions.filter((entry) => entry.id !== session.id);
    nextSessions.push(session);
    await dataStore.writeStore({ ...store, sessions: nextSessions });
  }

  async listMemoryByStudentId(studentId: string): Promise<MemoryRecord[]> {
    const store = await dataStore.readStore();
    return store.memories
      .filter((memory) => memory.studentId === studentId)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }

  async appendMemory(memory: MemoryRecord): Promise<void> {
    const store = await dataStore.readStore();
    await dataStore.writeStore({
      ...store,
      memories: [memory, ...store.memories].slice(0, 1000)
    });
  }

  sanitizeUser(user: StoredUserRecord): UserAccount {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}

export const appRepository = new AppRepository();
