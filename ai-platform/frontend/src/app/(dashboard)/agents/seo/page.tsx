'use client';
import { useState } from 'react';
import { Search, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import api from '@/lib/api';

const TABS = [
  { id: 'keyword', label: 'Keyword Research' },
  { id: 'audit', label: 'Technical Audit' },
  { id: 'gap', label: 'Content Gap' },
  { id: 'competitor', label: 'Competitor Analysis' },
];

export default function SEOAgentPage() {
  const [tab, setTab] = useState('keyword');
  const [inputs, setInputs] = useState({ topic: '', url: '', competitor: '' });
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const PROMPTS: Record<string, string> = {
    keyword: `You are an expert SEO analyst. Perform comprehensive keyword research for: "${inputs.topic}"

Provide:
1. **Primary Keywords** (5-10) with estimated monthly search volume, difficulty (Easy/Medium/Hard), and CPC
2. **Long-tail Keywords** (10-15) with less competition
3. **Question-based Keywords** (what/how/why/best)
4. **LSI Keywords** (semantic keywords to include)
5. **Content Recommendations** (what content to create based on these keywords)

Format as a structured report with tables where appropriate.`,

    audit: `You are an SEO technical expert. Perform a comprehensive technical SEO audit checklist for URL: "${inputs.url || 'a typical website'}"

Audit these categories:
1. **Meta Tags** (title, description, OG tags)
2. **Page Speed** (Core Web Vitals, image optimization, caching)
3. **Mobile Optimization** (responsive design, mobile usability)
4. **Structured Data** (Schema.org markup)
5. **URL Structure** (clean URLs, canonicalization)
6. **Internal Linking** strategy
7. **Security** (HTTPS, security headers)
8. **Content Quality** (thin content, duplicate content)
9. **Crawlability** (robots.txt, sitemap, indexing)

Provide actionable fixes for each issue found.`,

    gap: `You are a content strategy expert. Analyze content gaps between:
My site: "${inputs.url}"
Competitor: "${inputs.competitor}"

Provide:
1. **Topics competitor covers that I don't**
2. **Content types they use** (videos, infographics, tools, guides)
3. **Keyword gaps** they're ranking for
4. **Quick wins** — low competition topics to target immediately
5. **Content calendar** — 3-month plan to fill gaps

Be specific and actionable.`,

    competitor: `You are a competitive intelligence expert. Analyze this competitor for SEO: "${inputs.competitor}"

Provide:
1. **Estimated Traffic & Rankings overview**
2. **Top performing content** (likely pages driving traffic)
3. **Backlink Profile** (types of sites they get links from)
4. **Content Strategy** (posting frequency, content types)
5. **SWOT Analysis** — Strengths, Weaknesses, Opportunities, Threats
6. **Attack Strategy** — How to outrank them in 90 days

Structure this as a strategic report.`,
  };

  const runAgent = async () => {
    const prompt = PROMPTS[tab];
    if (!prompt.includes(inputs.topic) && !inputs.topic && !inputs.url) {
      toast.error('Fill in the required fields');
      return;
    }
    setLoading(true);
    setResult('');

    try {
      const token = localStorage.getItem('accessToken');
      const { data: chatData } = await api.post('/chats', { title: `SEO: ${tab}` });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/chats/${chatData.chat.id}/messages`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ content: prompt, provider: 'anthropic', model: 'claude-sonnet-4-5' }),
        }
      );

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullResult = '';

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of decoder.decode(value, { stream: true }).split('\n')) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6));
              if (event.type === 'chunk') { fullResult += event.content; setResult(fullResult); }
            } catch {}
          }
        }
      }
    } catch {
      toast.error('Agent request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">SEO Agent</h1>
        <p className="text-gray-400 text-sm mt-1">Powered by Claude — enterprise-grade SEO analysis</p>
      </div>

      <div className="flex gap-1 mb-6 flex-wrap">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === id ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white bg-gray-900 border border-white/5'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          {(tab === 'keyword') && (
            <div>
              <label className="block text-sm text-gray-400 mb-2">Topic / Niche</label>
              <input
                value={inputs.topic}
                onChange={(e) => setInputs((i) => ({ ...i, topic: e.target.value }))}
                placeholder="e.g. Next.js development agency, SaaS SEO tools..."
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
          {(tab === 'audit' || tab === 'gap') && (
            <div>
              <label className="block text-sm text-gray-400 mb-2">Your Website URL</label>
              <input
                value={inputs.url}
                onChange={(e) => setInputs((i) => ({ ...i, url: e.target.value }))}
                placeholder="https://techgeekstudio.com"
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
          {(tab === 'gap' || tab === 'competitor') && (
            <div>
              <label className="block text-sm text-gray-400 mb-2">Competitor URL</label>
              <input
                value={inputs.competitor}
                onChange={(e) => setInputs((i) => ({ ...i, competitor: e.target.value }))}
                placeholder="https://competitor.com"
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <button
            onClick={runAgent}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-medium py-3 rounded-xl transition-colors"
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</>
            ) : (
              <><Search className="w-4 h-4" /> Run SEO Agent</>
            )}
          </button>
        </div>

        <div className="bg-gray-900 border border-white/5 rounded-xl overflow-hidden min-h-64">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
            <span className="text-sm font-medium text-gray-300">Analysis Result</span>
            {result && (
              <button
                onClick={() => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white"
              >
                {copied ? <><Check className="w-3.5 h-3.5 text-green-400" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
              </button>
            )}
          </div>
          <div className="p-4 overflow-y-auto max-h-[500px]">
            {result ? (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-gray-600">
                <Search className="w-8 h-8" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
