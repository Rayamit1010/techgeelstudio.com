'use client';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, Check, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAgentRun } from '@/hooks/useAgentRun';

export interface AgentTab {
  id: string;
  label: string;
  /** Input fields to collect for this tab */
  fields: { key: string; label: string; placeholder: string; type?: 'text' | 'textarea' }[];
  /** Builds the prompt from collected field values */
  buildPrompt: (values: Record<string, string>) => string;
}

interface AgentWorkbenchProps {
  title: string;
  subtitle: string;
  tabs: AgentTab[];
  provider?: 'openai' | 'anthropic' | 'gemini';
  model?: string;
}

export function AgentWorkbench({ title, subtitle, tabs, provider = 'anthropic', model = 'claude-sonnet-4-5' }: AgentWorkbenchProps) {
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const { result, loading, run } = useAgentRun();

  const tab = tabs.find((t) => t.id === activeTab)!;

  const handleRun = () => {
    const missing = tab.fields.some((f) => !values[f.key]?.trim());
    if (missing) { toast.error('Fill in all fields'); return; }
    run(tab.buildPrompt(values), provider, model, `${title}: ${tab.label}`);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        <p className="text-gray-400 text-sm mt-1">{subtitle}</p>
      </div>

      <div className="flex gap-1 mb-6 flex-wrap">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === t.id ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white bg-gray-900 border border-white/5'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          {tab.fields.map((f) => (
            <div key={f.key}>
              <label className="block text-sm text-gray-400 mb-2">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea
                  value={values[f.key] || ''}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                  rows={4}
                  placeholder={f.placeholder}
                  className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none"
                />
              ) : (
                <input
                  value={values[f.key] || ''}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              )}
            </div>
          ))}

          <button
            onClick={handleRun}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-medium py-3 rounded-xl transition-colors"
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Running...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Run {tab.label}</>
            )}
          </button>
        </div>

        <div className="bg-gray-900 border border-white/5 rounded-xl overflow-hidden min-h-64">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
            <span className="text-sm font-medium text-gray-300">Result</span>
            {result && (
              <button
                onClick={() => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white"
              >
                {copied ? <><Check className="w-3.5 h-3.5 text-green-400" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
              </button>
            )}
          </div>
          <div className="p-4 overflow-y-auto max-h-[520px]">
            {result ? (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-gray-600">
                <Sparkles className="w-8 h-8" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
