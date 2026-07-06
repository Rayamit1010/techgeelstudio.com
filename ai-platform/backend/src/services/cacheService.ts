import crypto from 'crypto';
import { redis, RedisKeys } from '../config/redis';

export const cacheService = {
  generateKey(userId: string, message: string, model: string): string {
    const raw = `${userId}:${model}:${message}`;
    return crypto.createHash('sha256').update(raw).digest('hex').substring(0, 32);
  },

  async get(key: string): Promise<string | null> {
    return redis.get(RedisKeys.responseCache(key));
  },

  async set(key: string, value: string, ttl = 3600): Promise<void> {
    await redis.setex(RedisKeys.responseCache(key), ttl, value);
  },

  async invalidateUser(userId: string): Promise<void> {
    const pattern = `cache:ai:*${userId}*`;
    const keys = await redis.keys(pattern);
    if (keys.length) await redis.del(...keys);
  },
};
