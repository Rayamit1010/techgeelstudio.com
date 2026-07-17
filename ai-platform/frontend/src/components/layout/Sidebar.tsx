'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MessageSquare, Image, Video, Code2, Search, BarChart3,
  Settings, CreditCard, Home, Plus, ChevronLeft, Zap, Shield,
  Scale, TrendingUp, Cpu
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useState } from 'react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: Home },
  { label: 'New Chat', href: '/chat/new', icon: Plus, highlight: true },
  { label: 'Chat History', href: '/chat', icon: MessageSquare },
  { label: 'Image Studio', href: '/image-studio', icon: Image },
  { label: 'Video Studio', href: '/video-studio', icon: Video },
  { label: 'Code Assistant', href: '/code-assistant', icon: Code2 },
  { label: 'SEO Agent', href: '/agents/seo', icon: Search },
  { label: 'Marketing Agent', href: '/agents/marketing', icon: BarChart3 },
  { label: 'Development Agent', href: '/agents/development', icon: Cpu },
  { label: 'Legal Agent', href: '/agents/legal', icon: Scale },
  { label: 'Finance Agent', href: '/agents/finance', icon: TrendingUp },
  { label: 'Settings', href: '/settings', icon: Settings },
  { label: 'Billing', href: '/billing', icon: CreditCard },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={cn(
      'flex flex-col h-full bg-gray-950 border-r border-white/5 transition-all duration-200',
      collapsed ? 'w-16' : 'w-60'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-white text-sm leading-tight">
            TechGeekStudio<br />
            <span className="text-indigo-400 font-normal text-xs">AI Platform</span>
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-gray-500 hover:text-gray-300"
        >
          <ChevronLeft className={cn('w-4 h-4 transition-transform', collapsed && 'rotate-180')} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV_ITEMS.map(({ label, href, icon: Icon, highlight }) => {
          const isActive = pathname === href || (href !== '/dashboard' && pathname?.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                highlight
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                  : isActive
                  ? 'bg-white/10 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}

        {user?.role === 'admin' && (
          <Link
            href="/admin"
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
              pathname?.startsWith('/admin')
                ? 'bg-white/10 text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            )}
          >
            <Shield className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>Admin Panel</span>}
          </Link>
        )}
      </nav>

      {/* User */}
      {user && (
        <div className="p-3 border-t border-white/5">
          {!collapsed ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
              <button onClick={logout} className="text-gray-500 hover:text-red-400 text-xs">
                Out
              </button>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white mx-auto">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
