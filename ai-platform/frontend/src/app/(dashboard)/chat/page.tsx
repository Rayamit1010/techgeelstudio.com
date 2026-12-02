'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { MessageSquare, Plus, Search, Clock } from 'lucide-react';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { PROVIDER_COLORS, PROVIDER_LABELS } from '@/lib/utils';

export default function ChatHistoryPage() {
  const [search, setSearch] = useState('');

  const { data } = useQuery({
    queryKey: ['chats', 'history', search],
    queryFn: () => api.get(`/chats?limit=50${search ? `&search=${encodeURIComponent(search)}` : ''}`).then((r) => r.data),
  });

  const chats = data?.chats || [];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Chat History</h1>
          <p className="text-gray-400 text-sm mt-1">All your conversations</p>
        </div>
        <Link
          href="/chat/new"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" /> New Chat
        </Link>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search conversations..."
          className="w-full bg-gray-900 border border-white/10 rounded-lg pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="bg-gray-900 border border-white/5 rounded-xl overflow-hidden">
        {chats.length ? (
          <div className="divide-y divide-white/5">
            {chats.map((chat: { id: string; title: string; provider?: string; last_message?: string; updated_at?: string; message_count?: number }) => (
              <Link
                key={chat.id}
                href={`/chat/${chat.id}`}
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-white/5 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-white truncate">{chat.title}</p>
                    {chat.provider && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${PROVIDER_COLORS[chat.provider]}`}>
                        {PROVIDER_LABELS[chat.provider]}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{chat.last_message || 'No messages'}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500 flex-shrink-0">
                  <Clock className="w-3 h-3" />
                  {formatDate(chat.updated_at || '')}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <MessageSquare className="w-8 h-8 text-gray-600 mb-2" />
            <p className="text-gray-500 text-sm">{search ? 'No matching conversations' : 'No conversations yet'}</p>
            <Link href="/chat/new" className="text-indigo-400 text-sm mt-2 hover:text-indigo-300">
              Start your first chat →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
