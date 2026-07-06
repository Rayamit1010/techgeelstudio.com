'use client';
import { useState } from 'react';
import { Code2, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import api from '@/lib/api';

const LANGUAGES = ['JavaScript', 'TypeScript', 'PHP', 'Laravel', 'React', 'Node.js', 'Python', 'MySQL', 'PostgreSQL', 'MongoDB', 'Docker', 'Bash'];
const TASKS = [
  { id: 'generate', label: 'Generate Code' },
  { id: 'review', label: 'Review Code' },
  { id: 'fix', label: 'Fix Bugs' },
  { id: 'explain', label: 'Explain Code' },
  { id: 'api', label: 'Generate API' },
  { id: 'schema', label: 'DB Schema' },
  { id: 'docs', label: 'Documentation' },
];

export default function CodeAssistantPage() {
  const [task, setTask] = useState('generate');
  const [language, setLanguage] = useState('TypeScript');
  const [code, setCode] = useState('');
  const [instruction, setInstruction] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async () => {
    if (!instruction.trim() && !code.trim()) {
      toast.error('Provide an instruction or code');
      return;
    }
    setLoading(true);
    setResult('');

    const prompts: Record<string, string> = {
      generate: `Generate ${language} code for: ${instruction}. Provide complete, production-ready code with comments.`,
      review: `Review this ${language} code and provide detailed feedback:\n\n\`\`\`${language.toLowerCase()}\n${code}\n\`\`\``,
      fix: `Fix the bugs in this ${language} code:\n\n\`\`\`${language.toLowerCase()}\n${code}\n\`\`\`\n\nContext: ${instruction}`,
      explain: `Explain this ${language} code in detail:\n\n\`\`\`${language.toLowerCase()}\n${code}\n\`\`\``,
      api: `Design a ${language} REST API for: ${instruction}. Include routes, controllers, validation, and example requests/responses.`,
      schema: `Design a database schema for: ${instruction}. Include table definitions, relationships, and indexes.`,
      docs: `Generate comprehensive documentation for this ${language} code:\n\n\`\`\`${language.toLowerCase()}\n${code}\n\`\`\``,
    };

    try {
      // Use SSE streaming
      const token = localStorage.getItem('accessToken');
      let chatId = '';

      // Create chat first
      const { data: chatData } = await api.post('/chats', { title: `Code: ${instruction.substring(0, 40)}` });
      chatId = chatData.chat.id;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/chats/${chatId}/messages`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ content: prompts[task], provider: 'anthropic', model: 'claude-sonnet-4-5' }),
        }
      );

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullResult = '';

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split('\n')) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6));
              if (event.type === 'chunk') {
                fullResult += event.content;
                setResult(fullResult);
              }
            } catch {}
          }
        }
      }
    } catch {
      toast.error('Request failed');
    } finally {
      setLoading(false);
    }
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied!');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Code Assistant</h1>
        <p className="text-gray-400 text-sm mt-1">Powered by Claude — your expert pair programmer</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Task</label>
            <div className="grid grid-cols-4 gap-1.5">
              {TASKS.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setTask(id)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                    task === id ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white border border-white/5'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Language / Framework</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
            >
              {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Instruction / Description</label>
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              rows={3}
              placeholder="Describe what you need..."
              className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          {['review', 'fix', 'explain', 'docs'].includes(task) && (
            <div>
              <label className="block text-sm text-gray-400 mb-2">Your Code</label>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={8}
                placeholder="Paste your code here..."
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-mono focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-medium py-3 rounded-xl transition-colors"
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
            ) : (
              <><Code2 className="w-4 h-4" /> Run with Claude</>
            )}
          </button>
        </div>

        {/* Result */}
        <div className="bg-gray-900 border border-white/5 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
            <span className="text-sm font-medium text-gray-300">Result</span>
            {result && (
              <button onClick={copyResult} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors">
                {copied ? <><Check className="w-3.5 h-3.5 text-green-400" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
              </button>
            )}
          </div>
          <div className="p-4 h-[calc(100%-49px)] overflow-y-auto">
            {result ? (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown
                  components={{
                    code({ className, children }) {
                      const match = /language-(\w+)/.exec(className || '');
                      if (match) {
                        return (
                          <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div">
                            {String(children).replace(/\n$/, '')}
                          </SyntaxHighlighter>
                        );
                      }
                      return <code className="bg-gray-700 px-1 py-0.5 rounded text-xs">{children}</code>;
                    },
                  }}
                >
                  {result}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-600">
                <Code2 className="w-8 h-8" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
