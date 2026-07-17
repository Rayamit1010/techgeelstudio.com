'use client';
import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Sparkles, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ModelOption {
  id: string;
  label: string;
  provider: 'auto' | 'openai' | 'anthropic' | 'gemini';
  model?: string;
  hint: string;
  dot: string;
}

export const MODELS: ModelOption[] = [
  { id: 'auto', label: 'Auto Route', provider: 'auto', hint: 'Picks the best model per task', dot: 'bg-gradient-to-r from-indigo-400 to-violet-400' },
  { id: 'gpt-4o', label: 'GPT-4o', provider: 'openai', model: 'gpt-4o', hint: 'OpenAI · most capable', dot: 'bg-green-400' },
  { id: 'gpt-4o-mini', label: 'GPT-4o Mini', provider: 'openai', model: 'gpt-4o-mini', hint: 'OpenAI · fast & cheap', dot: 'bg-green-300' },
  { id: 'claude-opus', label: 'Claude Opus', provider: 'anthropic', model: 'claude-opus-4-8', hint: 'Anthropic · deep reasoning', dot: 'bg-orange-400' },
  { id: 'claude-sonnet', label: 'Claude Sonnet', provider: 'anthropic', model: 'claude-sonnet-4-5', hint: 'Anthropic · best for code', dot: 'bg-orange-300' },
  { id: 'claude-haiku', label: 'Claude Haiku', provider: 'anthropic', model: 'claude-haiku-4-5-20251001', hint: 'Anthropic · fast', dot: 'bg-amber-300' },
  { id: 'gemini-pro', label: 'Gemini 1.5 Pro', provider: 'gemini', model: 'gemini-1.5-pro', hint: 'Google · multimodal', dot: 'bg-blue-400' },
  { id: 'gemini-flash', label: 'Gemini 1.5 Flash', provider: 'gemini', model: 'gemini-1.5-flash', hint: 'Google · fast multimodal', dot: 'bg-blue-300' },
];

interface ModelSelectorProps {
  value: string;
  onChange: (option: ModelOption) => void;
}

export function ModelSelector({ value, onChange }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = MODELS.find((m) => m.id === value) || MODELS[0];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 text-xs text-gray-300 bg-gray-800 hover:bg-gray-700 border border-white/10 rounded-lg px-2.5 py-1.5 transition-colors"
      >
        <span className={cn('w-2 h-2 rounded-full', selected.dot)} />
        <span className="font-medium">{selected.label}</span>
        <ChevronDown className={cn('w-3 h-3 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute bottom-full mb-2 left-0 w-64 bg-gray-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 animate-fade-in">
          <div className="px-3 py-2 border-b border-white/5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs font-medium text-gray-400">Choose a model</span>
          </div>
          <div className="max-h-72 overflow-y-auto py-1">
            {MODELS.map((m) => (
              <button
                key={m.id}
                onClick={() => { onChange(m); setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-white/5 transition-colors text-left"
              >
                <span className={cn('w-2 h-2 rounded-full flex-shrink-0', m.dot)} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white">{m.label}</p>
                  <p className="text-xs text-gray-500">{m.hint}</p>
                </div>
                {m.id === value && <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
