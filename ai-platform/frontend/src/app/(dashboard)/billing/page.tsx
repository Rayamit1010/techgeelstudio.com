'use client';
import { useQuery } from '@tanstack/react-query';
import { Check, Zap, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { formatCredits } from '@/lib/utils';

const PLAN_COLORS: Record<string, string> = {
  free: 'border-white/10',
  starter: 'border-indigo-500/50',
  pro: 'border-violet-500/50 ring-1 ring-violet-500/30',
  enterprise: 'border-cyan-500/50',
};

export default function BillingPage() {
  const { data: plansData } = useQuery({
    queryKey: ['plans'],
    queryFn: () => api.get('/billing/plans').then((r) => r.data),
  });

  const { data: subData } = useQuery({
    queryKey: ['subscription'],
    queryFn: () => api.get('/billing/subscription').then((r) => r.data),
  });

  const { data: creditsData } = useQuery({
    queryKey: ['credits'],
    queryFn: () => api.get('/user/credits').then((r) => r.data),
  });

  const handleSubscribe = async (planSlug: string) => {
    if (planSlug === 'free') return;
    try {
      const { data } = await api.post('/billing/subscribe', { planSlug });
      window.location.assign(data.url);
    } catch {
      toast.error('Failed to start checkout');
    }
  };

  const handlePortal = async () => {
    try {
      const { data } = await api.post('/billing/portal');
      window.open(data.url, '_blank');
    } catch {
      toast.error('Failed to open billing portal');
    }
  };

  const currentPlan = subData?.subscription?.plan_slug || 'free';

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Billing & Credits</h1>
        <p className="text-gray-400 text-sm mt-1">Manage your subscription and usage</p>
      </div>

      {/* Credits Summary */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-900 border border-white/5 rounded-xl p-5">
          <p className="text-sm text-gray-400 mb-1">Credits Remaining</p>
          <p className="text-3xl font-bold text-white">{formatCredits(creditsData?.credits?.balance || 0)}</p>
        </div>
        <div className="bg-gray-900 border border-white/5 rounded-xl p-5">
          <p className="text-sm text-gray-400 mb-1">Credits Used</p>
          <p className="text-3xl font-bold text-white">{formatCredits(creditsData?.credits?.total_used || 0)}</p>
        </div>
        <div className="bg-gray-900 border border-white/5 rounded-xl p-5">
          <p className="text-sm text-gray-400 mb-1">Current Plan</p>
          <p className="text-3xl font-bold text-white capitalize">{currentPlan}</p>
        </div>
      </div>

      {/* Plans */}
      <h2 className="text-lg font-semibold text-white mb-4">Upgrade Your Plan</h2>
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        {plansData?.plans?.map((plan: { id: string; slug: string; name: string; price_monthly: number; credits_per_month: number; features: string[] }) => (
          <div
            key={plan.id}
            className={`bg-gray-900 border rounded-xl p-5 relative ${PLAN_COLORS[plan.slug]}`}
          >
            {plan.slug === 'pro' && (
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-violet-600 text-white text-xs px-3 py-0.5 rounded-full">
                Most Popular
              </div>
            )}
            <h3 className="font-bold text-white text-lg">{plan.name}</h3>
            <div className="mt-2 mb-4">
              <span className="text-3xl font-bold text-white">${plan.price_monthly}</span>
              {plan.price_monthly > 0 && <span className="text-gray-400 text-sm">/month</span>}
            </div>

            <div className="space-y-2 mb-6">
              {plan.features.map((feature: string, i: number) => (
                <div key={i} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                  <span className="text-xs text-gray-300">{feature}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => handleSubscribe(plan.slug)}
              disabled={currentPlan === plan.slug}
              className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                currentPlan === plan.slug
                  ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                  : plan.slug === 'pro'
                  ? 'bg-violet-600 hover:bg-violet-500 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              {currentPlan === plan.slug ? 'Current Plan' : `Get ${plan.name}`}
            </button>
          </div>
        ))}
      </div>

      {currentPlan !== 'free' && (
        <button
          onClick={handlePortal}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white border border-white/10 px-4 py-2.5 rounded-lg transition-colors"
        >
          <CreditCard className="w-4 h-4" />
          Manage Subscription & Invoices
        </button>
      )}
    </div>
  );
}
