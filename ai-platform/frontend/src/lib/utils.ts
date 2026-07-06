import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / 86400000);

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.substring(0, length) + '...' : str;
}

export function formatCredits(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toLocaleString();
}

export const PROVIDER_COLORS: Record<string, string> = {
  openai: 'text-green-400 bg-green-400/10',
  anthropic: 'text-orange-400 bg-orange-400/10',
  gemini: 'text-blue-400 bg-blue-400/10',
};

export const PROVIDER_LABELS: Record<string, string> = {
  openai: 'GPT',
  anthropic: 'Claude',
  gemini: 'Gemini',
};
