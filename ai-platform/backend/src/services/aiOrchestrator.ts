import { Intent } from '../types';
import { openaiService } from './openaiService';
import { anthropicService } from './anthropicService';
import { geminiService } from './geminiService';
import { cacheService } from './cacheService';
import { query } from '../config/database';
import { randomUUID } from 'node:crypto';
import { logger } from '../utils/logger';

// Keyword maps for intent detection
const CODING_KEYWORDS = /\b(code|coding|bug|debug|function|class|typescript|javascript|python|php|laravel|react|node|sql|database|schema|api endpoint|algorithm|refactor|test|unit test|architecture|devops|docker|git|error|exception|stack trace|review my code|fix this|explain this code)\b/i;
const IMAGE_KEYWORDS = /\b(generate image|create image|draw|illustrate|picture of|photo of|visual|artwork|logo|icon|banner|poster|thumbnail|design a|make an image)\b/i;
const VIDEO_KEYWORDS = /\b(generate video|create video|make a video|animate|reel|short video|video of|footage)\b/i;
const SEO_KEYWORDS = /\b(seo|search engine|keyword research|backlink|meta description|title tag|sitemap|page rank|serp|organic traffic|content strategy|content gap)\b/i;
const BUSINESS_KEYWORDS = /\b(business|marketing|sales|revenue|customer|strategy|competitor|market|pricing|pitch|startup|saas|b2b|b2c|funnel|conversion|lead|campaign|email marketing|ad copy|landing page)\b/i;

export function detectIntent(message: string): Intent {
  if (IMAGE_KEYWORDS.test(message)) {
    return { provider: 'gemini', model: 'gemini-2.0-flash-exp', taskType: 'image_generation', confidence: 0.95, reasoning: 'Image generation request detected' };
  }
  if (VIDEO_KEYWORDS.test(message)) {
    return { provider: 'gemini', model: 'gemini-1.5-pro', taskType: 'video_generation', confidence: 0.95, reasoning: 'Video generation request detected' };
  }
  if (CODING_KEYWORDS.test(message)) {
    return { provider: 'anthropic', model: 'claude-sonnet-4-5', taskType: 'coding', confidence: 0.9, reasoning: 'Code/development task detected' };
  }
  if (SEO_KEYWORDS.test(message)) {
    return { provider: 'anthropic', model: 'claude-sonnet-4-5', taskType: 'seo', confidence: 0.85, reasoning: 'SEO task — Claude excels at structured analysis' };
  }
  if (BUSINESS_KEYWORDS.test(message)) {
    return { provider: 'openai', model: 'gpt-4o-mini', taskType: 'business', confidence: 0.85, reasoning: 'Business/marketing task — GPT-4o optimized for this' };
  }
  return { provider: 'openai', model: 'gpt-4o-mini', taskType: 'general', confidence: 0.7, reasoning: 'General conversation — GPT-4o-mini default' };
}

async function retryWithBackoff<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const error = err as { status?: number; message?: string };
      if (error.status === 429 && attempt < maxRetries - 1) {
        const wait = Math.pow(2, attempt) * 1000;
        logger.warn(`Rate limited, retrying in ${wait}ms`, { attempt });
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Max retries exceeded');
}

async function logUsage(params: {
  userId: string;
  chatId?: string;
  provider: string;
  model: string;
  taskType: string;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
  latencyMs: number;
  status: string;
}): Promise<void> {
  try {
    await query(
      `INSERT INTO ai_usage_logs (id, user_id, chat_id, provider, model, task_type, prompt_tokens, completion_tokens, total_tokens, cost_usd, latency_ms, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        randomUUID(), params.userId, params.chatId || null, params.provider, params.model,
        params.taskType, params.promptTokens, params.completionTokens,
        params.promptTokens + params.completionTokens, params.costUsd, params.latencyMs, params.status,
      ]
    );
  } catch (err) {
    logger.error('Failed to log AI usage', { error: (err as Error).message });
  }
}

export interface StreamOptions {
  userId: string;
  chatId?: string;
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  provider?: 'openai' | 'anthropic' | 'gemini';
  model?: string;
  onChunk: (chunk: string) => void;
  onDone: (metadata: { promptTokens: number; completionTokens: number; costUsd: number; model: string; provider: string }) => void;
  onError: (err: Error) => void;
}

export async function streamResponse(opts: StreamOptions): Promise<void> {
  const lastMessage = opts.messages[opts.messages.length - 1].content;
  const intent = opts.provider
    ? { provider: opts.provider, model: opts.model || 'gpt-4o-mini', taskType: 'manual', confidence: 1.0, reasoning: 'Manual override' }
    : detectIntent(lastMessage);

  const start = Date.now();
  let promptTokens = 0;
  let completionTokens = 0;

  try {
    await retryWithBackoff(async () => {
      if (intent.provider === 'anthropic') {
        const result = await anthropicService.streamChat(opts.messages, intent.model, opts.onChunk);
        promptTokens = result.promptTokens;
        completionTokens = result.completionTokens;
      } else if (intent.provider === 'gemini') {
        const result = await geminiService.streamChat(opts.messages, intent.model, opts.onChunk);
        promptTokens = result.promptTokens;
        completionTokens = result.completionTokens;
      } else {
        const result = await openaiService.streamChat(opts.messages, intent.model, opts.onChunk);
        promptTokens = result.promptTokens;
        completionTokens = result.completionTokens;
      }
    });

    const costUsd = getCostUsd(intent.provider, intent.model, promptTokens, completionTokens);
    const latencyMs = Date.now() - start;

    opts.onDone({ promptTokens, completionTokens, costUsd, model: intent.model, provider: intent.provider });

    await logUsage({
      userId: opts.userId, chatId: opts.chatId,
      provider: intent.provider, model: intent.model, taskType: intent.taskType,
      promptTokens, completionTokens, costUsd, latencyMs, status: 'success',
    });
  } catch (err) {
    opts.onError(err as Error);
    await logUsage({
      userId: opts.userId, chatId: opts.chatId,
      provider: intent.provider, model: intent.model, taskType: intent.taskType,
      promptTokens: 0, completionTokens: 0, costUsd: 0, latencyMs: Date.now() - start, status: 'error',
    });
  }
}

// Cost per 1M tokens in USD
const COSTS: Record<string, { input: number; output: number }> = {
  'gpt-4o': { input: 5.0, output: 15.0 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
  'gpt-3.5-turbo': { input: 0.5, output: 1.5 },
  'claude-opus-4-8': { input: 15.0, output: 75.0 },
  'claude-sonnet-4-5': { input: 3.0, output: 15.0 },
  'claude-haiku-4-5-20251001': { input: 0.25, output: 1.25 },
  'gemini-1.5-pro': { input: 1.25, output: 5.0 },
  'gemini-1.5-flash': { input: 0.075, output: 0.3 },
  'gemini-2.0-flash-exp': { input: 0.0, output: 0.0 },
};

export function getCostUsd(provider: string, model: string, promptTokens: number, completionTokens: number): number {
  const cost = COSTS[model] || { input: 1.0, output: 3.0 };
  return (promptTokens / 1_000_000) * cost.input + (completionTokens / 1_000_000) * cost.output;
}
