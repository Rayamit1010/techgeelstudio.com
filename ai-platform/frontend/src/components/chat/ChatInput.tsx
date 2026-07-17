'use client';
import { useState, useRef, useEffect } from 'react';
import { Send, Square, Paperclip, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/store/chatStore';
import { ModelSelector, ModelOption } from './ModelSelector';

const SUGGESTIONS = [
  'Write a Python function to sort a list of objects by multiple fields',
  'Create a React hook for debounced search input',
  'Generate a landing page copy for a SaaS product',
  'Analyze the SEO issues with my website',
  'Design a PostgreSQL schema for an e-commerce platform',
];

interface ChatInputProps {
  onSend: (content: string, provider?: string, model?: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const { isStreaming } = useChatStore();
  const [content, setContent] = useState('');
  const [selectedModel, setSelectedModel] = useState<ModelOption>({ id: 'auto', label: 'Auto Route', provider: 'auto', hint: '', dot: '' });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [content]);

  const handleSend = () => {
    if (!content.trim() || isStreaming || disabled) return;
    const provider = selectedModel.provider === 'auto' ? undefined : selectedModel.provider;
    onSend(content.trim(), provider, selectedModel.model);
    setContent('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-white/5 bg-gray-950 p-4">
      {!content && (
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
          {SUGGESTIONS.slice(0, 3).map((s, i) => (
            <button
              key={i}
              onClick={() => setContent(s)}
              className="text-xs text-gray-400 bg-gray-800 hover:bg-gray-700 border border-white/5 rounded-full px-3 py-1.5 whitespace-nowrap transition-colors flex-shrink-0"
            >
              {s.substring(0, 45)}...
            </button>
          ))}
        </div>
      )}

      <div className="bg-gray-900 border border-white/10 rounded-xl p-3">
        <div className="flex items-end gap-2">
          <button className="text-gray-500 hover:text-gray-300 p-1 flex-shrink-0 self-end">
            <Paperclip className="w-4 h-4" />
          </button>

          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message TechGeekStudio AI... (Shift+Enter for newline)"
            rows={1}
            className="flex-1 bg-transparent text-white text-sm resize-none focus:outline-none placeholder-gray-600 min-h-[24px]"
          />

          <button
            onClick={handleSend}
            disabled={!content.trim() || isStreaming || disabled}
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center transition-colors flex-shrink-0 self-end',
              content.trim() && !isStreaming
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            )}
          >
            {isStreaming ? <Square className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-white/5">
          <ModelSelector value={selectedModel.id} onChange={setSelectedModel} />
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Sparkles className="w-3 h-3" />
            <span>{selectedModel.provider === 'auto' ? 'Smart routing on' : `Forced: ${selectedModel.label}`}</span>
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-600 text-center mt-2">
        AI can make mistakes. Verify important information.
      </p>
    </div>
  );
}
