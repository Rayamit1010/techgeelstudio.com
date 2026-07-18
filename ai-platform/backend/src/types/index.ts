export interface User {
  id: string;
  email: string;
  password_hash?: string;
  name: string;
  avatar_url?: string;
  role: 'user' | 'admin';
  google_id?: string;
  is_verified: boolean;
  is_active: boolean;
  stripe_customer_id?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Plan {
  id: string;
  name: string;
  slug: 'free' | 'starter' | 'pro' | 'enterprise';
  price_monthly: number;
  credits_per_month: number;
  stripe_price_id?: string;
  features: string[];
  is_active: boolean;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  stripe_subscription_id?: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete';
  current_period_start: Date;
  current_period_end: Date;
  cancel_at_period_end: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Credits {
  id: string;
  user_id: string;
  balance: number;
  total_purchased: number;
  total_used: number;
  updated_at: Date;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: 'credit_purchase' | 'credit_usage' | 'subscription_payment' | 'refund';
  amount: number;
  credits_delta: number;
  description: string;
  stripe_payment_intent_id?: string;
  metadata: Record<string, unknown>;
  created_at: Date;
}

export interface Chat {
  id: string;
  user_id: string;
  title: string;
  model_used: string;
  provider: 'openai' | 'anthropic' | 'gemini';
  is_pinned: boolean;
  created_at: Date;
  updated_at: Date;
  message_count?: number;
  last_message?: string;
}

export interface Message {
  id: string;
  chat_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model?: string;
  provider?: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  cost_usd?: number;
  latency_ms?: number;
  created_at: Date;
}

export interface AIUsageLog {
  id: string;
  user_id: string;
  chat_id?: string;
  model: string;
  provider: 'openai' | 'anthropic' | 'gemini';
  task_type: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  cost_usd: number;
  latency_ms: number;
  status: 'success' | 'error' | 'rate_limited';
  error_message?: string;
  created_at: Date;
}

export interface GeneratedImage {
  id: string;
  user_id: string;
  prompt: string;
  style?: string;
  url: string;
  thumbnail_url?: string;
  width: number;
  height: number;
  model: string;
  cost_credits: number;
  created_at: Date;
}

export interface GeneratedVideo {
  id: string;
  user_id: string;
  prompt: string;
  type: 'text-to-video' | 'image-to-video';
  url?: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  model: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  cost_credits: number;
  created_at: Date;
}

export interface APIKey {
  id: string;
  user_id: string;
  name: string;
  key_prefix: string;
  key_hash: string;
  last_used_at?: Date;
  permissions: string[];
  is_active: boolean;
  created_at: Date;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  resource: string;
  resource_id?: string;
  details: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  created_at: Date;
}

export interface Intent {
  provider: 'openai' | 'anthropic' | 'gemini';
  model: string;
  taskType: string;
  confidence: number;
  reasoning: string;
}

export interface StreamChunk {
  type: 'content' | 'done' | 'error' | 'metadata';
  content?: string;
  metadata?: {
    model: string;
    provider: string;
    promptTokens?: number;
    completionTokens?: number;
    costUsd?: number;
  };
  error?: string;
}

type AppUser = User;

declare global {
  namespace Express {
    // Merge our User shape into Passport's Express.User so req.user is fully typed
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface User extends AppUser {}
    interface Request {
      userId?: string;
    }
  }
}
