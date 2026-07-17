'use client';
import { useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { ChatInput } from '@/components/chat/ChatInput';
import { MessageBubble, TypingIndicator } from '@/components/chat/MessageBubble';
import { useChatStore } from '@/store/chatStore';
import { useChat } from '@/hooks/useChat';

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const { messages, setMessages, isStreaming, streamingContent } = useChatStore();
  const { sendMessage } = useChat(id);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data } = useQuery({
    queryKey: ['chat', id],
    queryFn: () => api.get(`/chats/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  useEffect(() => {
    if (data?.messages) setMessages(data.messages);
  }, [data, setMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  const handleSend = (content: string, provider?: string, model?: string) => {
    sendMessage(content, id, provider, model);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {isStreaming && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-300">
              AI
            </div>
            <div className="bg-gray-800 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%]">
              {streamingContent ? (
                <p className="text-sm text-gray-100 whitespace-pre-wrap">{streamingContent}</p>
              ) : (
                <div className="flex gap-1.5">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              )}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={handleSend} disabled={isStreaming} />
    </div>
  );
}
