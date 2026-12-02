import Redis from 'ioredis';
import { logger } from '../utils/logger';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: true,
  retryStrategy: (times: number) => {
    if (times > 5) {
      logger.error('Redis max retries exceeded');
      return null;
    }
    return Math.min(times * 200, 2000);
  },
});

redis.on('error', (err) => {
  logger.error('Redis error', { error: err.message });
});

redis.on('connect', () => {
  logger.info('Redis connected');
});

export async function connectRedis(): Promise<void> {
  await redis.connect();
}

export const RedisKeys = {
  refreshToken: (userId: string) => `refresh:${userId}`,
  emailVerification: (token: string) => `verify:${token}`,
  passwordReset: (token: string) => `reset:${token}`,
  rateLimitAI: (userId: string) => `ratelimit:ai:${userId}`,
  responseCache: (key: string) => `cache:ai:${key}`,
  userCredits: (userId: string) => `credits:${userId}`,
  apiKey: (keyHash: string) => `apikey:${keyHash}`,
};
