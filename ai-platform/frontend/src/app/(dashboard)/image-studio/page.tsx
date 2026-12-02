'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, Download, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';

const STYLES = ['Photorealistic', 'Artistic', 'Anime', 'Sketch', 'Watercolor', '3D Render', 'Digital Art', 'Oil Painting'];

export default function ImageStudioPage() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('Photorealistic');
  const [loading, setLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'generate' | 'gallery'>('generate');

  const { data: galleryData, refetch } = useQuery({
    queryKey: ['images'],
    queryFn: () => api.get('/ai/images').then((r) => r.data),
    enabled: activeTab === 'gallery',
  });

  const handleGenerate = async () => {
    if (!prompt.trim()) { toast.error('Enter a prompt first'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/image/generate', { prompt, style });
      setGeneratedImage(data.image.url);
      toast.success('Image generated!');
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
        <h1 className="text-2xl font-bold text-white">Image Studio</h1>
        <p className="text-gray-400 text-sm mt-1">Generate stunning images with AI</p>
      </div>

      <div className="flex gap-1 mb-6">
        {(['generate', 'gallery'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
              activeTab === tab ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'generate' ? (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                placeholder="A futuristic cityscape at sunset with neon lights reflecting on wet streets..."
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Style</label>
              <div className="grid grid-cols-4 gap-2">
                {STYLES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStyle(s)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                      style === s ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white border border-white/5'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-medium py-3 rounded-xl transition-colors"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Image (10 credits)
                </>
              )}
            </button>
          </div>

          {/* Preview */}
          <div className="bg-gray-900 border border-white/5 rounded-xl overflow-hidden aspect-square flex items-center justify-center">
            {generatedImage ? (
              <div className="relative w-full h-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={generatedImage} alt="Generated" className="w-full h-full object-cover" />
                <div className="absolute bottom-3 right-3">
                  <a
                    href={generatedImage}
                    download
                    className="flex items-center gap-2 bg-black/50 hover:bg-black/70 text-white text-xs px-3 py-2 rounded-lg transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <ImageIcon className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Your image will appear here</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {galleryData?.images?.map((img: { id: string; url: string; prompt: string }) => (
            <div key={img.id} className="bg-gray-900 border border-white/5 rounded-xl overflow-hidden group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.prompt} className="w-full aspect-square object-cover" />
              <div className="p-2">
                <p className="text-xs text-gray-400 truncate">{img.prompt}</p>
              </div>
            </div>
          ))}
          {!galleryData?.images?.length && (
            <div className="col-span-full text-center py-12 text-gray-500">
              <ImageIcon className="w-8 h-8 mx-auto mb-2 text-gray-600" />
              No images generated yet
            </div>
          )}
        </div>
      )}
    </div>
  );
}
