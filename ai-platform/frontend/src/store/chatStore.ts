'use client';
import { create } from 'zustand';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  provider?: string;
  created_at?: string;
}

export interface Chat {
  id: string;
  title: string;
  model_used?: string;
  provider?: string;
  message_count?: number;
  last_message?: string;
  updated_at?: string;
  is_pinned?: boolean;
}

interface ChatState {
  chats: Chat[];
  currentChat: Chat | null;
  messages: Message[];
  isStreaming: boolean;
  streamingContent: string;
  setChats: (chats: Chat[]) => void;
  setCurrentChat: (chat: Chat | null) => void;
  setMessages: (messages: Message[]) => void;
  appendMessage: (message: Message) => void;
  setStreaming: (isStreaming: boolean) => void;
  appendStreamChunk: (chunk: string) => void;
  finalizeStream: (messageId: string, model?: string, provider?: string) => void;
  clearStream: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  chats: [],
  currentChat: null,
  messages: [],
  isStreaming: false,
  streamingContent: '',

  setChats: (chats) => set({ chats }),
  setCurrentChat: (currentChat) => set({ currentChat }),
  setMessages: (messages) => set({ messages }),
  appendMessage: (message) => set((s) => ({ messages: [...s.messages, message] })),
  setStreaming: (isStreaming) => set({ isStreaming, streamingContent: isStreaming ? '' : '' }),
  appendStreamChunk: (chunk) => set((s) => ({ streamingContent: s.streamingContent + chunk })),

  finalizeStream: (messageId, model, provider) =>
    set((s) => ({
      isStreaming: false,
      messages: [
        ...s.messages,
        {
          id: messageId,
          role: 'assistant',
          content: s.streamingContent,
          model,
          provider,
          created_at: new Date().toISOString(),
        },
      ],
      streamingContent: '',
    })),

  clearStream: () => set({ isStreaming: false, streamingContent: '' }),
}));
