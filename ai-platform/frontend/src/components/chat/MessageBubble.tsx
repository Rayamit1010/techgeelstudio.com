'use client';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check, ThumbsUp, ThumbsDown, RefreshCw } from 'lucide-react';
import { cn, PROVIDER_COLORS, PROVIDER_LABELS } from '@/lib/utils';
import type { Message } from '@/store/chatStore';

interface MessageBubbleProps {
  message: Message;
  onRegenerate?: () => void;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="text-gray-500 hover:text-gray-300 transition-colors">
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

export function MessageBubble({ message, onRegenerate }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={cn('flex gap-3 group', isUser ? 'flex-row-reverse' : 'flex-row')}>
      {/* Avatar */}
      <div className={cn(
        'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-1',
        isUser ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-300'
      )}>
        {isUser ? 'U' : 'AI'}
      </div>

      <div className={cn('flex flex-col gap-1 max-w-[80%]', isUser ? 'items-end' : 'items-start')}>
        {/* Provider badge */}
        {!isUser && message.provider && (
          <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', PROVIDER_COLORS[message.provider])}>
            {PROVIDER_LABELS[message.provider]} · {message.model?.split('-')[0]}
          </span>
        )}

        {/* Content */}
        <div className={cn(
          'rounded-2xl px-4 py-3 text-sm',
          isUser
            ? 'bg-indigo-600 text-white rounded-tr-sm'
            : 'bg-gray-800 text-gray-100 rounded-tl-sm'
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const code = String(children).replace(/\n$/, '');
                    if (match) {
                      return (
                        <div className="relative">
                          <div className="flex items-center justify-between bg-gray-900 px-3 py-1.5 rounded-t-lg border-b border-white/5">
                            <span className="text-xs text-gray-400">{match[1]}</span>
                            <CopyButton text={code} />
                          </div>
                          <SyntaxHighlighter
                            style={oneDark}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{ margin: 0, borderRadius: '0 0 8px 8px', fontSize: '12px' }}
                          >
                            {code}
                          </SyntaxHighlighter>
                        </div>
                      );
                    }
                    return <code className="bg-gray-700 px-1 py-0.5 rounded text-xs" {...props}>{children}</code>;
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className={cn(
          'flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity',
          isUser ? 'flex-row-reverse' : 'flex-row'
        )}>
          <CopyButton text={message.content} />
          {!isUser && (
            <>
              <button className="text-gray-500 hover:text-green-400 transition-colors">
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>
              <button className="text-gray-500 hover:text-red-400 transition-colors">
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
              {onRegenerate && (
                <button onClick={onRegenerate} className="text-gray-500 hover:text-indigo-400 transition-colors">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator({ provider }: { provider?: string }) {
  return (
    <div className="flex gap-3">
      <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-300 flex-shrink-0">
        AI
      </div>
      <div className="bg-gray-800 rounded-2xl rounded-tl-sm px-4 py-3">
        {provider && (
          <p className="text-xs text-gray-500 mb-1.5">{PROVIDER_LABELS[provider] || 'AI'} is thinking...</p>
        )}
        <div className="flex gap-1.5">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
      </div>
    </div>
  );
}
