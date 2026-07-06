import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

const createLimiter = (max: number, windowMs: number, message: string) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
    keyGenerator: (req: Request) => req.userId || req.ip || 'unknown',
  });

export const generalLimiter = createLimiter(
  parseInt(process.env.RATE_LIMIT_MAX || '100'),
  parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
  'Too many requests, please slow down'
);

export const authLimiter = createLimiter(10, 15 * 60 * 1000, 'Too many auth attempts, try again later');

export const aiLimiter = createLimiter(
  parseInt(process.env.AI_RATE_LIMIT_MAX || '20'),
  parseInt(process.env.AI_RATE_LIMIT_WINDOW_MS || '60000'),
  'AI request limit reached, upgrade your plan or wait'
);

export const uploadLimiter = createLimiter(10, 60 * 1000, 'Upload limit reached');
