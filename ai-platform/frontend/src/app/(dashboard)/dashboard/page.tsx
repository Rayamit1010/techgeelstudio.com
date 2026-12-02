'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { MessageSquare, Image, Code2, Search, Zap, TrendingUp, Clock, CreditCard } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatCredits, formatDate } from '@/lib/utils';

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string | number; icon: React.ElementType; color: string }) {
  return (
    <div className="bg-gray-900 border border-white/5 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-gray-400">{label}</p>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: credits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => api.get('/user/credits').then((r) => r.data),
  });

  const { data: chatsData } = useQuery({
    queryKey: ['chats', 1],
    queryFn: () => api.get('/chats?limit=5').then((r) => r.data),
  });

  const { data: usageData } = useQuery({
    queryKey: ['usage'],
    queryFn: () => api.get('/user/usage').then((r) => r.data),
  });

  const quickActions = [
    { label: 'New Chat', href: '/chat/new', icon: MessageSquare, desc: 'Ask anything', color: 'bg-indigo-600' },
    { label: 'Generate Image', href: '/image-studio', icon: Image, desc: 'Create with Gemini', color: 'bg-violet-600' },
    { label: 'Write Code', href: '/code-assistant', icon: Code2, desc: 'Powered by Claude', color: 'bg-blue-600' },
    { label: 'SEO Analysis', href: '/agents/seo', icon: Search, desc: 'Keyword research', color: 'bg-cyan-600' },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          Good morning, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-400 text-sm mt-1">Here&apos;s your AI workspace overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Credits Remaining"
          value={formatCredits(credits?.credits?.balance || 0)}
          icon={Zap}
          color="bg-indigo-600/20 text-indigo-400"
        />
        <StatCard
          label="Total Conversations"
          value={chatsData?.chats?.length || 0}
          icon={MessageSquare}
          color="bg-violet-600/20 text-violet-400"
        />
        <StatCard
          label="API Calls (30d)"
          value={usageData?.usage?.reduce((sum: number, u: { calls: number }) => sum + parseInt(String(u.calls)), 0) || 0}
          icon={TrendingUp}
          color="bg-cyan-600/20 text-cyan-400"
        />
        <StatCard
          label="Credits Used"
          value={formatCredits(credits?.credits?.total_used || 0)}
          icon={CreditCard}
          color="bg-orange-600/20 text-orange-400"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <h2 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">Quick Actions</h2>
          <div className="space-y-2">
            {quickActions.map(({ label, href, icon: Icon, desc, color }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 bg-gray-900 border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors group"
              >
                <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white group-hover:text-indigo-300 transition-colors">{label}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Conversations */}
        <div className="lg:col-span-2">
          <h2 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">Recent Conversations</h2>
          <div className="bg-gray-900 border border-white/5 rounded-xl overflow-hidden">
            {chatsData?.chats?.length ? (
              <div className="divide-y divide-white/5">
                {chatsData.chats.map((chat: { id: string; title: string; provider?: string; last_message?: string; updated_at?: string }) => (
                  <Link
                    key={chat.id}
                    href={`/chat/${chat.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{chat.title}</p>
                      <p className="text-xs text-gray-500 truncate">{chat.last_message}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      {formatDate(chat.updated_at || '')}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageSquare className="w-8 h-8 text-gray-600 mb-2" />
                <p className="text-gray-500 text-sm">No conversations yet</p>
                <Link href="/chat/new" className="text-indigo-400 text-sm mt-2 hover:text-indigo-300">
                  Start your first chat →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
