import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { redis, RedisKeys } from '../config/redis';

const ACCESS_TOKEN_EXPIRY = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_TOKEN_EXPIRY_SECONDS = 30 * 24 * 60 * 60; // 30 days

export function generateAccessToken(userId: string, role: string): string {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET!, {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  } as jwt.SignOptions);
}

export async function generateRefreshToken(userId: string): Promise<string> {
  const token = crypto.randomBytes(64).toString('hex');
  await redis.setex(RedisKeys.refreshToken(userId), REFRESH_TOKEN_EXPIRY_SECONDS, token);
  return token;
}

export async function verifyRefreshToken(userId: string, token: string): Promise<boolean> {
  const stored = await redis.get(RedisKeys.refreshToken(userId));
  return stored === token;
}

export async function revokeRefreshToken(userId: string): Promise<void> {
  await redis.del(RedisKeys.refreshToken(userId));
}

export async function generateEmailVerificationToken(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  await redis.setex(RedisKeys.emailVerification(token), 24 * 60 * 60, userId);
  return token;
}

export async function verifyEmailToken(token: string): Promise<string | null> {
  const userId = await redis.get(RedisKeys.emailVerification(token));
  if (userId) await redis.del(RedisKeys.emailVerification(token));
  return userId;
}

export async function generatePasswordResetToken(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  await redis.setex(RedisKeys.passwordReset(token), 60 * 60, userId); // 1 hour
  return token;
}

export async function verifyPasswordResetToken(token: string): Promise<string | null> {
  const userId = await redis.get(RedisKeys.passwordReset(token));
  if (userId) await redis.del(RedisKeys.passwordReset(token));
  return userId;
}
