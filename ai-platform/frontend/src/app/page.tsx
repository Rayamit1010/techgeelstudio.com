import Link from 'next/link';
import { Zap, Code2, Image, Video, Search, BarChart3, Check, ArrowRight } from 'lucide-react';

const FEATURES = [
  { icon: Zap, title: 'Smart AI Routing', desc: 'Automatically picks GPT-4o, Claude, or Gemini based on your task.', color: 'text-indigo-400 bg-indigo-400/10' },
  { icon: Code2, title: 'Code Assistant', desc: 'Claude-powered coding, debugging, review, and architecture design.', color: 'text-blue-400 bg-blue-400/10' },
  { icon: Image, title: 'Image Generation', desc: 'Create stunning visuals with DALL-E 3 and Gemini Vision.', color: 'text-violet-400 bg-violet-400/10' },
  { icon: Video, title: 'Video Generation', desc: 'Text-to-video and image-to-video with Gemini.', color: 'text-pink-400 bg-pink-400/10' },
  { icon: Search, title: 'SEO Agent', desc: 'Keyword research, technical audits, and competitor analysis.', color: 'text-green-400 bg-green-400/10' },
  { icon: BarChart3, title: 'Marketing Agent', desc: 'Ad copy, email sequences, and landing page content.', color: 'text-cyan-400 bg-cyan-400/10' },
];

const PLANS = [
  { name: 'Free', price: 0, credits: '100', features: ['100 credits/month', 'GPT-4o Mini access', 'Basic chat', 'Community support'] },
  { name: 'Starter', price: 9, credits: '1,000', features: ['1,000 credits/month', 'All AI models', 'Image generation', 'Priority support'], popular: false },
  { name: 'Pro', price: 29, credits: '5,000', features: ['5,000 credits/month', 'All AI models + Image & Video', 'SEO & Marketing agents', 'API access', 'Priority support'], popular: true },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-gray-950/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">TechGeekStudio AI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors">Sign in</Link>
            <Link href="/register" className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              Get Started Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(99,102,241,0.25),transparent)]" />
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-indigo-600/10 border border-indigo-600/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm text-indigo-300">GPT-4o · Claude · Gemini — All in one</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
            <span className="bg-gradient-to-r from-white via-indigo-200 to-violet-400 bg-clip-text text-transparent">
              AI Superpower
            </span>
            <br />
            for Your Business
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            One platform. Three AI giants. Automatic routing to the best model for every task —
            code, content, images, video, SEO, and more.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-8 py-3.5 rounded-xl text-lg transition-colors"
            >
              Start Free — 100 credits <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/login"
              className="flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium px-8 py-3.5 rounded-xl text-lg transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Everything you need</h2>
            <p className="text-gray-400">Built for developers, marketers, and creators</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-gray-900 border border-white/5 rounded-xl p-6 hover:border-white/10 transition-colors">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-white mb-2">{title}</h3>
                <p className="text-gray-400 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-12">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Type your request', desc: 'Ask anything in natural language — code, content, images, analysis.' },
              { step: '02', title: 'AI routes automatically', desc: 'Our orchestrator detects intent and routes to the optimal model.' },
              { step: '03', title: 'Get expert results', desc: 'Receive high-quality responses from GPT-4o, Claude, or Gemini.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-600/30 flex items-center justify-center text-indigo-400 font-bold text-lg mx-auto mb-4">
                  {step}
                </div>
                <h3 className="font-semibold text-white mb-2">{title}</h3>
                <p className="text-gray-400 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-6 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Simple pricing</h2>
            <p className="text-gray-400">Start free. Scale as you grow.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PLANS.map(({ name, price, credits, features, popular }) => (
              <div
                key={name}
                className={`bg-gray-900 border rounded-xl p-6 relative ${
                  popular ? 'border-indigo-500/50 ring-1 ring-indigo-500/20' : 'border-white/10'
                }`}
              >
                {popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-bold text-white">{name}</h3>
                <div className="my-4">
                  <span className="text-4xl font-extrabold text-white">${price}</span>
                  {price > 0 && <span className="text-gray-400">/month</span>}
                </div>
                <p className="text-sm text-indigo-400 mb-4">{credits} credits/month</p>
                <div className="space-y-2 mb-6">
                  {features.map((f) => (
                    <div key={f} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                      <span className="text-sm text-gray-300">{f}</span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/register"
                  className={`block text-center py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    popular
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
                  }`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <span className="font-semibold text-white text-sm">TechGeekStudio AI</span>
          </div>
          <p className="text-gray-500 text-sm">© 2026 TechGeekStudio. All rights reserved.</p>
          <div className="flex gap-4 text-sm text-gray-500">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
