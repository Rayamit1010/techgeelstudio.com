'use client';
import { Bell, Plus } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';

interface HeaderProps {
  title?: string;
}

export function Header({ title = 'TechGeekStudio AI' }: HeaderProps) {
  const { user, logout } = useAuthStore();

  return (
    <header className="h-14 border-b border-white/5 bg-gray-950/80 backdrop-blur-sm flex items-center px-6 gap-4">
      <h1 className="font-semibold text-white flex-1">{title}</h1>

      <Link
        href="/chat/new"
        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-3 py-1.5 rounded-lg transition-colors"
      >
        <Plus className="w-4 h-4" />
        New Chat
      </Link>

      <button className="text-gray-400 hover:text-white relative">
        <Bell className="w-5 h-5" />
      </button>

      {user && (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="hidden md:block">
            <p className="text-sm text-white font-medium leading-none">{user.name}</p>
            <p className="text-xs text-gray-500">{user.role}</p>
          </div>
        </div>
      )}
    </header>
  );
}
