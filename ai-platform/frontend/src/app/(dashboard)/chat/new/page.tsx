'use client';
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bot, Zap } from 'lucide-react';
import api from '@/lib/api';
import { ChatInput } from '@/components/chat/ChatInput';
import { MessageBubble, TypingIndicator } from '@/components/chat/MessageBubble';
import { useChatStore } from '@/store/chatStore';
import { useChat } from '@/hooks/useChat';

export default function NewChatPage() {
  const { startNewChat } = useChat();
  const { isStreaming, streamingContent, messages, setMessages } = useChatStore();

  useEffect(() => {
    setMessages([]);
  }, [setMessages]);

  const handleSend = (content: string, provider?: string, model?: string) => {
    startNewChat(content, provider, model);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-600/30 flex items-center justify-center mx-auto mb-4">
            <Zap className="w-8 h-8 text-indigo-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">TechGeekStudio AI</h2>
          <p className="text-gray-400 text-sm">
            Ask anything. I&apos;ll automatically route your request to the best AI model —
            Claude for code, GPT-4o for business, Gemini for images.
          </p>

          <div className="grid grid-cols-1 gap-2 mt-6">
            {[
              { label: '💻 Code & Debug', prompt: 'Write a React hook for infinite scroll with Intersection Observer' },
              { label: '📈 SEO & Marketing', prompt: 'Do keyword research for a Next.js development agency' },
              { label: '🎨 Generate Image', prompt: 'Generate a professional tech company hero image with dark theme' },
              { label: '🏢 Business', prompt: 'Create a go-to-market strategy for a B2B SaaS product' },
            ].map(({ label, prompt }) => (
              <button
                key={label}
                onClick={() => handleSend(prompt)}
                className="text-left p-3 bg-gray-900 border border-white/5 hover:border-indigo-500/30 rounded-xl transition-colors"
              >
                <span className="text-sm font-medium text-gray-300">{label}</span>
                <p className="text-xs text-gray-500 mt-0.5 truncate">{prompt}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
      <ChatInput onSend={handleSend} />
    </div>
  );
}
