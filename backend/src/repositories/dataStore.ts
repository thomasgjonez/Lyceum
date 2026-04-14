import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import type {
  LearningSession,
  MemoryRecord,
  StudentProfile,
  UserAccount
} from "../types/domain.js";

interface StoredUserRecord extends UserAccount {
  passwordHash: string;
  passwordSalt: string;
}

interface StoredData {
  users: StoredUserRecord[];
  profiles: StudentProfile[];
  sessions: LearningSession[];
  memories: MemoryRecord[];
}

const defaultDataDirectoryUrl = new URL("../../data/", import.meta.url);
const defaultDataFileUrl = new URL("../../data/store.json", import.meta.url);
const now = new Date().toISOString();

const seedData: StoredData = {
  users: [
    {
      id: "user-demo",
      name: "Demo Student",
      email: "demo@example.com",
      passwordHash: "demo-password-hash",
      passwordSalt: "demo-password-salt",
      createdAt: now,
      updatedAt: now
    }
  ],
  profiles: [
    {
      id: "student-demo",
      userId: "user-demo",
      name: "Demo Student",
      email: "demo@example.com",
      goals: ["Improve algebra fundamentals", "Build confidence with practice problems"],
      skillLevel: "beginner",
      learningStyle: "mixed",
      subjectFocus: ["Algebra", "Equations"],
      pacingPreference: "guided",
      createdAt: now,
      updatedAt: now
    }
  ],
  sessions: [
    {
      id: "session-demo",
      studentId: "student-demo",
      userId: "user-demo",
      topic: "Algebra foundations",
      currentTopic: "Solving one-step equations",
      status: "active",
      summary: "The student has started reviewing algebra foundations and basic equation solving.",
      lastTutorType: "concept-tutor",
      messages: [
        {
          id: "message-demo-student",
          sessionId: "session-demo",
          studentId: "student-demo",
          role: "student",
          content: "Can you explain what a variable means in algebra?",
          createdAt: now
        },
        {
          id: "message-demo-assistant",
          sessionId: "session-demo",
          studentId: "student-demo",
          role: "assistant",
          tutorType: "concept-tutor",
          content: "A variable is a symbol, usually a letter, that stands for a value that can change.",
          createdAt: now
        }
      ],
      startedAt: now,
      updatedAt: now
    }
  ],
  memories: [
    {
      id: "memory-demo-preference",
      studentId: "student-demo",
      kind: "preference",
      content: "The student prefers mixed explanations with concrete examples.",
      createdAt: now
    }
  ]
};

let initialized = false;
let writeQueue = Promise.resolve();

function resolveDataFileUrl(): URL {
  const customPath = process.env.DATA_STORE_FILE;
  if (!customPath) {
    return defaultDataFileUrl;
  }

  return pathToFileURL(path.resolve(customPath));
}

function resolveDataDirectoryUrl(): URL {
  const customPath = process.env.DATA_STORE_FILE;
  if (!customPath) {
    return defaultDataDirectoryUrl;
  }

  return pathToFileURL(path.dirname(path.resolve(customPath)) + path.sep);
}

async function ensureStoreExists(): Promise<void> {
  if (initialized) {
    return;
  }

  await mkdir(resolveDataDirectoryUrl(), { recursive: true });

  try {
    await readFile(resolveDataFileUrl(), "utf8");
  } catch {
    await writeFile(resolveDataFileUrl(), JSON.stringify(seedData, null, 2), "utf8");
  }

  initialized = true;
}

async function readStore(): Promise<StoredData> {
  await ensureStoreExists();
  const raw = await readFile(resolveDataFileUrl(), "utf8");
  return JSON.parse(raw) as StoredData;
}

async function writeStore(data: StoredData): Promise<void> {
  await ensureStoreExists();
  writeQueue = writeQueue.then(() =>
    writeFile(resolveDataFileUrl(), JSON.stringify(data, null, 2), "utf8")
  );
  await writeQueue;
}

export const dataStore = {
  async isReady(): Promise<boolean> {
    try {
      await ensureStoreExists();
      return true;
    } catch {
      return false;
    }
  },
  readStore,
  writeStore
};

export type { StoredData, StoredUserRecord };
