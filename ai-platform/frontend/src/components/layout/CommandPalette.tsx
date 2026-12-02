'use client';
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search, MessageSquare, Image, Video, Code2, Settings, CreditCard,
  Home, Sparkles, BarChart3, Scale, TrendingUp, LayoutGrid
} from 'lucide-react';

interface Command {
  label: string;
  href: string;
  icon: React.ElementType;
  group: string;
  keywords?: string;
}

const COMMANDS: Command[] = [
  { label: 'Dashboard', href: '/dashboard', icon: Home, group: 'Navigate' },
  { label: 'New Chat', href: '/chat/new', icon: MessageSquare, group: 'Navigate', keywords: 'ask ai talk' },
  { label: 'Chat History', href: '/chat', icon: MessageSquare, group: 'Navigate' },
  { label: 'Image Studio', href: '/image-studio', icon: Image, group: 'Create', keywords: 'generate picture art' },
  { label: 'Video Studio', href: '/video-studio', icon: Video, group: 'Create', keywords: 'generate reel' },
  { label: 'Code Assistant', href: '/code-assistant', icon: Code2, group: 'Create', keywords: 'programming develop debug' },
  { label: 'SEO Agent', href: '/agents/seo', icon: Search, group: 'Agents', keywords: 'keyword audit' },
  { label: 'Marketing Agent', href: '/agents/marketing', icon: BarChart3, group: 'Agents', keywords: 'ad copy email' },
  { label: 'Development Agent', href: '/agents/development', icon: Code2, group: 'Agents', keywords: 'architecture api' },
  { label: 'Legal Agent', href: '/agents/legal', icon: Scale, group: 'Agents', keywords: 'contract terms' },
  { label: 'Finance Agent', href: '/agents/finance', icon: TrendingUp, group: 'Agents', keywords: 'budget forecast invoice' },
  { label: 'Billing & Credits', href: '/billing', icon: CreditCard, group: 'Account' },
  { label: 'Settings', href: '/settings', icon: Settings, group: 'Account', keywords: 'profile preferences' },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return open ? <CommandPalettePanel onClose={() => setOpen(false)} /> : null;
}

function CommandPalettePanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return COMMANDS;
    return COMMANDS.filter((c) =>
      c.label.toLowerCase().includes(q) || c.keywords?.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [query]);

  const go = (href: string) => { router.push(href); onClose(); };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === 'Enter' && filtered[active]) { e.preventDefault(); go(filtered[active].href); }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg bg-gray-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={handleKeyDown}
            placeholder="Search actions, pages, agents..."
            className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder-gray-600"
          />
          <kbd className="text-xs text-gray-500 bg-gray-800 border border-white/10 rounded px-1.5 py-0.5">ESC</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto py-2">
          {filtered.length ? (
            filtered.map((c, i) => (
              <button
                key={c.href}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(c.href)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                  i === active ? 'bg-indigo-600/20' : 'hover:bg-white/5'
                }`}
              >
                <c.icon className={`w-4 h-4 ${i === active ? 'text-indigo-400' : 'text-gray-500'}`} />
                <span className="flex-1 text-sm text-white">{c.label}</span>
                <span className="text-xs text-gray-600">{c.group}</span>
              </button>
            ))
          ) : (
            <div className="px-4 py-8 text-center text-sm text-gray-500">
              <Sparkles className="w-6 h-6 mx-auto mb-2 text-gray-600" />
              No results for &quot;{query}&quot;
            </div>
          )}
        </div>

        <div className="px-4 py-2 border-t border-white/5 flex items-center gap-3 text-xs text-gray-600">
          <span className="flex items-center gap-1"><LayoutGrid className="w-3 h-3" /> {filtered.length} actions</span>
          <span className="ml-auto">↑↓ navigate · ↵ open</span>
        </div>
      </div>
    </div>
  );
}
