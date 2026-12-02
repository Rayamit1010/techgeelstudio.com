'use client';
import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useChatStore } from '@/store/chatStore';

export function useChat(chatId?: string) {
  const router = useRouter();
  const { setStreaming, appendStreamChunk, finalizeStream, clearStream, appendMessage } = useChatStore();

  const createChat = useCallback(async (firstMessage?: string): Promise<string> => {
    const { data } = await api.post('/chats', { title: firstMessage?.substring(0, 60) || 'New Chat' });
    return data.chat.id;
  }, []);

  const sendMessage = useCallback(async (
    content: string,
    currentChatId: string,
    provider?: string,
    model?: string
  ): Promise<void> => {
    // Optimistically add user message
    appendMessage({
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    });

    setStreaming(true);

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/chats/${currentChatId}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content, provider, model }),
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Request failed');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No response stream');

      let messageId = '';
      let msgModel = '';
      let msgProvider = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const event = JSON.parse(line.slice(6));
            if (event.type === 'chunk') {
              appendStreamChunk(event.content);
            } else if (event.type === 'done') {
              messageId = event.messageId;
              msgModel = event.metadata?.model;
              msgProvider = event.metadata?.provider;
            } else if (event.type === 'error') {
              throw new Error(event.error);
            }
          } catch {}
        }
      }

      finalizeStream(messageId || `ai-${Date.now()}`, msgModel, msgProvider);
    } catch (err) {
      clearStream();
      toast.error((err as Error).message || 'Failed to send message');
    }
  }, [appendMessage, setStreaming, appendStreamChunk, finalizeStream, clearStream]);

  const startNewChat = useCallback(async (content: string, provider?: string, model?: string) => {
    try {
      const newChatId = await createChat(content);
      router.push(`/chat/${newChatId}`);
      // Small delay to allow navigation
      setTimeout(() => sendMessage(content, newChatId, provider, model), 300);
    } catch {
      toast.error('Failed to create chat');
    }
  }, [createChat, router, sendMessage]);

  return { sendMessage, createChat, startNewChat };
}
