import { PhoneAlreadyRegisteredError } from '../errors/phone-already-registered.error';
import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.module';
import { Prisma } from '../../../generated/prisma/client';
import { toAccountView } from '../helpers/account-view';
import { refreshTokenExpiry } from '../helpers/refresh-token-expiry';
import { accountViewSelect, usableRefreshTokenWhere } from './account-queries';

// Lost replies in a row before the oldest unused replacement is dropped.
const maxPendingTokens = 10;

const holdsToken = (hash: string) => ({
  OR: [{ tokenHash: hash }, { pendingHashes: { has: hash } }],
});

@Injectable()
export class AccountRepository {
  constructor(private readonly db: DatabaseService) {}
  credentials(phone: string) {
    return this.db.user.findUnique({
      where: { phone },
      select: {
        id: true,
        securityStamp: true,
        passwordHash: true,
        isActive: true,
      },
    });
  }
  async register(
    phone: string,
    name: string,
    passwordHash: string,
    tokenHash: string,
  ) {
    try {
      return await this.db.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: { phone, name, passwordHash, phoneVerifiedAt: new Date() },
          select: { securityStamp: true, ...accountViewSelect },
        });
        const grant = await tx.refreshToken.create({
          data: {
            userId: user.id,
            securityStamp: user.securityStamp,
            tokenHash,
            expiresAt: refreshTokenExpiry(),
          },
          select: { id: true, userId: true },
        });
        return {
          ...grant,
          securityStamp: user.securityStamp,
          account: toAccountView(user),
        };
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002' &&
        JSON.stringify(error.meta).includes('phone')
      )
        throw new PhoneAlreadyRegisteredError(error);
      throw error;
    }
  }
  async start(id: string, userId: string, stamp: string, tokenHash: string) {
    try {
      const user = await this.db.user.update({
        where: { id: userId, isActive: true, securityStamp: stamp },
        data: {
          refreshTokens: {
            create: {
              id,
              securityStamp: stamp,
              tokenHash,
              expiresAt: refreshTokenExpiry(),
            },
          },
        },
        select: accountViewSelect,
      });
      return { id, userId, securityStamp: stamp, account: toAccountView(user) };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      )
        return null;
      throw error;
    }
  }

  /**
   * Issues a replacement and keeps the used token valid until the phone uses
   * that replacement, because the reply can be lost with the connection.
   */
  rotate(usedHash: string, newHash: string) {
    return this.db.$transaction(async (tx) => {
      const found = await tx.refreshToken.findFirst({
        where: holdsToken(usedHash),
        select: { id: true },
      });
      if (!found) return null;
      // Concurrent refreshes take turns, so each keeps the other's replacement.
      await tx.$queryRaw`SELECT id FROM "RefreshToken" WHERE id = ${found.id}::uuid FOR UPDATE`;
      const grant = await tx.refreshToken.findFirst({
        where: {
          id: found.id,
          ...holdsToken(usedHash),
          ...usableRefreshTokenWhere(),
          user: { isActive: true },
        },
        select: {
          id: true,
          userId: true,
          securityStamp: true,
          tokenHash: true,
          pendingHashes: true,
          user: { select: { ...accountViewSelect, securityStamp: true } },
        },
      });
      if (!grant || grant.securityStamp !== grant.user.securityStamp)
        return null;
      // Using a replacement proves it arrived and retires every older token.
      const pending =
        grant.tokenHash === usedHash
          ? grant.pendingHashes.slice(1 - maxPendingTokens)
          : [];
      await tx.refreshToken.update({
        where: { id: grant.id },
        data: {
          tokenHash: usedHash,
          pendingHashes: [...pending, newHash],
          lastSeenAt: new Date(),
          expiresAt: refreshTokenExpiry(),
        },
      });
      return {
        id: grant.id,
        userId: grant.userId,
        securityStamp: grant.securityStamp,
        account: toAccountView(grant.user),
      };
    });
  }

  /** The account of a live session, given proof of which reply arrived. */
  async current(
    id: string,
    userId: string,
    securityStamp: string,
    proof: string,
  ) {
    const grant = await this.db.refreshToken.findFirst({
      where: {
        id,
        userId,
        securityStamp,
        ...usableRefreshTokenWhere(),
        user: { isActive: true },
      },
      select: {
        securityStamp: true,
        pendingHashes: true,
        user: { select: { ...accountViewSelect, securityStamp: true } },
      },
    });
    if (!grant || grant.securityStamp !== grant.user.securityStamp) return null;
    const received = grant.pendingHashes.find((hash) => hash.startsWith(proof));
    // The refresh token came in the same reply, so the older one can go.
    if (received)
      await this.db.refreshToken.updateMany({
        where: { id, pendingHashes: { equals: grant.pendingHashes } },
        data: {
          tokenHash: received,
          pendingHashes: grant.pendingHashes.filter(
            (hash) => hash !== received,
          ),
        },
      });
    return toAccountView(grant.user);
  }
  resetPassword(phone: string, passwordHash: string) {
    return this.db.$transaction(async (tx) => {
      const updated = await tx.user.updateMany({
        where: { phone, isActive: true },
        data: { passwordHash, securityStamp: randomUUID() },
      });
      if (!updated.count) return false;
      await tx.refreshToken.updateMany({
        where: { user: { phone }, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      return true;
    });
  }
  revoke(tokenHash: string) {
    return this.db.refreshToken.updateMany({
      where: holdsToken(tokenHash),
      data: { revokedAt: new Date() },
    });
  }
}
