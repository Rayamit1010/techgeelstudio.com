'use client';
import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '@/lib/api';

/**
 * Runs a one-shot agent prompt against a chosen provider/model via the
 * streaming chat endpoint, returning the accumulated markdown result.
 */
export function useAgentRun() {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const run = useCallback(async (
    prompt: string,
    provider: 'openai' | 'anthropic' | 'gemini' = 'anthropic',
    model = 'claude-sonnet-4-5',
    title = 'Agent run'
  ): Promise<void> => {
    setLoading(true);
    setResult('');
    try {
      const token = localStorage.getItem('accessToken');
      const { data: chatData } = await api.post('/chats', { title });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/chats/${chatData.chat.id}/messages`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ content: prompt, provider, model }),
        }
      );

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Agent request failed');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let full = '';

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of decoder.decode(value, { stream: true }).split('\n')) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6));
              if (event.type === 'chunk') { full += event.content; setResult(full); }
              else if (event.type === 'error') throw new Error(event.error);
            } catch {}
          }
        }
      }
    } catch (err) {
      toast.error((err as Error).message || 'Agent failed');
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, run, setResult };
}
