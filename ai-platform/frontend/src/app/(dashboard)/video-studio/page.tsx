'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Video, Sparkles, Clock, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';

const DURATIONS = [5, 10, 15];
const RATIOS = ['16:9', '9:16', '1:1'];

export default function VideoStudioPage() {
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState(5);
  const [ratio, setRatio] = useState('16:9');
  const [loading, setLoading] = useState(false);

  const { data: videosData, refetch } = useQuery({
    queryKey: ['videos'],
    queryFn: () => api.get('/ai/videos').then((r) => r.data),
    refetchInterval: 10000, // poll for status updates
  });

  const handleGenerate = async () => {
    if (!prompt.trim()) { toast.error('Enter a prompt'); return; }
    setLoading(true);
    try {
      await api.post('/ai/video/generate', {
        prompt,
        type: mode === 'text' ? 'text-to-video' : 'image-to-video',
        duration,
      });
      toast.success('Video generation started — check the gallery below');
      setPrompt('');
      refetch();
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Video Studio</h1>
        <p className="text-gray-400 text-sm mt-1">Generate videos from text or images with Gemini</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Controls */}
        <div className="space-y-4">
          <div className="flex gap-1">
            {(['text', 'image'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  mode === m ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white border border-white/5'
                }`}
              >
                {m === 'text' ? 'Text to Video' : 'Image to Video'}
              </button>
            ))}
          </div>

          {mode === 'image' && (
            <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center">
              <Video className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              <p className="text-sm text-gray-500">Drop an image or click to upload</p>
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-400 mb-2">
              {mode === 'text' ? 'Prompt' : 'Motion description'}
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              placeholder={mode === 'text' ? 'A drone shot flying over a neon city at night...' : 'Slow zoom in, gentle camera pan to the right...'}
              className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Duration</label>
              <div className="flex gap-2">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDuration(d)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                      duration === d ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 border border-white/5'
                    }`}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Aspect Ratio</label>
              <div className="flex gap-2">
                {RATIOS.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRatio(r)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                      ratio === r ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 border border-white/5'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-medium py-3 rounded-xl transition-colors"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Starting...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Generate Video (50 credits)</>
            )}
          </button>
        </div>

        {/* Info panel */}
        <div className="bg-gray-900 border border-white/5 rounded-xl p-6 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-indigo-400 mb-3">
            <Clock className="w-5 h-5" />
            <span className="font-medium">How video generation works</span>
          </div>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>• Video jobs run asynchronously and take 1-3 minutes.</li>
            <li>• Your video appears in the gallery below when ready.</li>
            <li>• Status updates automatically (polls every 10s).</li>
            <li>• Each generation costs 50 credits.</li>
          </ul>
        </div>
      </div>

      {/* Gallery */}
      <h2 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">Your Videos</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {videosData?.videos?.map((v: { id: string; prompt: string; status: string; url?: string }) => (
          <div key={v.id} className="bg-gray-900 border border-white/5 rounded-xl overflow-hidden">
            <div className="aspect-video bg-gray-800 flex items-center justify-center">
              {v.status === 'completed' && v.url ? (
                <video src={v.url} controls className="w-full h-full object-cover" />
              ) : v.status === 'failed' ? (
                <span className="text-red-400 text-sm">Generation failed</span>
              ) : (
                <div className="text-center">
                  <Loader2 className="w-6 h-6 text-indigo-400 animate-spin mx-auto mb-1" />
                  <span className="text-xs text-gray-500 capitalize">{v.status}...</span>
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="text-xs text-gray-400 truncate">{v.prompt}</p>
            </div>
          </div>
        ))}
        {!videosData?.videos?.length && (
          <div className="col-span-full text-center py-12 text-gray-500">
            <Video className="w-8 h-8 mx-auto mb-2 text-gray-600" />
            No videos yet
          </div>
        )}
      </div>
    </div>
  );
}
