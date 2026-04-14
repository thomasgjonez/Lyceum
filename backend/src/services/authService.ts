import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";

import type {
  AuthResponseData,
  CurrentUserResponseData,
  LoginRequestBody,
  SignupRequestBody
} from "../types/api.js";
import { appRepository } from "../repositories/appRepository.js";
import { conflict, unauthorized } from "../utils/errors.js";
import { env } from "../utils/env.js";

function hashPassword(password: string, salt: string): string {
  return pbkdf2Sync(password, salt, 100_000, 64, "sha512").toString("hex");
}

function encodeBase64Url(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

class AuthService {
  async signup(input: SignupRequestBody): Promise<AuthResponseData> {
    const existingUser = await appRepository.getUserByEmail(input.email);
    if (existingUser) {
      throw conflict("An account already exists for this email address.", ["email"]);
    }

    const now = new Date().toISOString();
    const passwordSalt = randomBytes(16).toString("hex");
    const userRecord = {
      id: crypto.randomUUID(),
      name: input.name,
      email: input.email.toLowerCase(),
      passwordSalt,
      passwordHash: hashPassword(input.password, passwordSalt),
      createdAt: now,
      updatedAt: now
    };

    await appRepository.saveUser(userRecord);

    return {
      token: this.createToken(userRecord.id),
      user: appRepository.sanitizeUser(userRecord)
    };
  }

  async login(input: LoginRequestBody): Promise<AuthResponseData> {
    const user = await appRepository.getUserByEmail(input.email);
    if (!user) {
      throw unauthorized("Invalid email or password.");
    }

    const attemptedHash = hashPassword(input.password, user.passwordSalt);
    const isValidPassword = timingSafeEqual(
      Buffer.from(attemptedHash, "hex"),
      Buffer.from(user.passwordHash, "hex")
    );

    if (!isValidPassword) {
      throw unauthorized("Invalid email or password.");
    }

    return {
      token: this.createToken(user.id),
      user: appRepository.sanitizeUser(user)
    };
  }

  async getCurrentUser(userId: string): Promise<CurrentUserResponseData> {
    const user = await appRepository.getUserById(userId);
    if (!user) {
      throw unauthorized("Session is no longer valid.");
    }

    return {
      user: appRepository.sanitizeUser(user)
    };
  }

  createToken(userId: string): string {
    const payload = JSON.stringify({
      userId,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7
    });
    const encodedPayload = encodeBase64Url(payload);
    const signature = createHmac("sha256", env.authTokenSecret)
      .update(encodedPayload)
      .digest("base64url");

    return `${encodedPayload}.${signature}`;
  }

  verifyToken(token: string): { userId: string } {
    const [encodedPayload, signature] = token.split(".");

    if (!encodedPayload || !signature) {
      throw unauthorized("Invalid auth token.");
    }

    const expectedSignature = createHmac("sha256", env.authTokenSecret)
      .update(encodedPayload)
      .digest("base64url");

    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      throw unauthorized("Invalid auth token.");
    }

    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as {
      userId: string;
      exp: number;
    };

    if (payload.exp < Date.now()) {
      throw unauthorized("Session expired. Please log in again.");
    }

    return {
      userId: payload.userId
    };
  }
}

export const authService = new AuthService();
