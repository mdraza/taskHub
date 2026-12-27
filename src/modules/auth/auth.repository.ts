import { User } from "../../models/User.model";
import { RefreshSession } from "../../models/RefreshSession.model";

import type { RegisterInput } from "./auth.validation";

export class AuthRepository {
  findByEmail(email: string) {
    return User.findOne({ email }).exec();
  }

  findByEmailWithPassword(email: string) {
    return User.findOne({ email }).select("+password").exec();
  }

  createUser(input: RegisterInput, hashedPassword: string) {
    return User.create({
      name: input.name,
      email: input.email,
      password: hashedPassword,
    });
  }

  findUserById(userId: string) {
    return User.findById(userId).exec();
  }

  createSession(data: { userId: string; tokenHash: string; expiresAt: Date }) {
    return RefreshSession.create(data);
  }

  findActiveSession(tokenHash: string) {
    return RefreshSession.findOne({
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }).exec();
  }

  revokeSession(tokenHash: string) {
    return RefreshSession.findOneAndUpdate(
      {
        tokenHash,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      },
      {
        new: true,
      },
    ).exec();
  }

  revokeAllUserSessions(userId: string) {
    return RefreshSession.updateMany(
      {
        userId,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      },
    ).exec();
  }
}
