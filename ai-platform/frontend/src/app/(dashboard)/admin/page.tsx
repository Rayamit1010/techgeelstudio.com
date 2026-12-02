'use client';
import { useQuery } from '@tanstack/react-query';
import { Users, DollarSign, Zap, Activity } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminPage() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== 'admin') router.push('/dashboard');
  }, [user, router]);

  const { data: dashData } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get('/admin/dashboard').then((r) => r.data),
    enabled: user?.role === 'admin',
  });

  const { data: usageData } = useQuery({
    queryKey: ['admin-usage'],
    queryFn: () => api.get('/admin/ai-usage').then((r) => r.data),
    enabled: user?.role === 'admin',
  });

  const { data: usersData } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/admin/users?limit=10').then((r) => r.data),
    enabled: user?.role === 'admin',
  });

  const stats = dashData?.stats;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Platform overview and management</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'bg-indigo-600/20 text-indigo-400' },
          { label: 'Monthly Revenue', value: `$${stats?.monthlyRevenue || 0}`, icon: DollarSign, color: 'bg-green-600/20 text-green-400' },
          { label: 'API Calls Today', value: stats?.apiCallsToday || 0, icon: Zap, color: 'bg-violet-600/20 text-violet-400' },
          { label: 'Active Subs', value: stats?.activeSubscriptions || 0, icon: Activity, color: 'bg-cyan-600/20 text-cyan-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-gray-900 border border-white/5 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-400">{label}</p>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* AI Usage by Provider */}
        <div className="bg-gray-900 border border-white/5 rounded-xl">
          <div className="px-4 py-3 border-b border-white/5">
            <h2 className="text-sm font-medium text-white">AI Usage (7 days)</h2>
          </div>
          <div className="divide-y divide-white/5">
            {usageData?.usage?.map((u: { provider: string; model: string; calls: number; tokens: number; cost: number }) => (
              <div key={`${u.provider}-${u.model}`} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm text-white">{u.model}</p>
                  <p className="text-xs text-gray-500 capitalize">{u.provider} · {u.calls} calls</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-white">${parseFloat(String(u.cost)).toFixed(4)}</p>
                  <p className="text-xs text-gray-500">{parseInt(String(u.tokens)).toLocaleString()} tokens</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-gray-900 border border-white/5 rounded-xl">
          <div className="px-4 py-3 border-b border-white/5">
            <h2 className="text-sm font-medium text-white">Recent Users</h2>
          </div>
          <div className="divide-y divide-white/5">
            {usersData?.users?.map((u: { id: string; name: string; email: string; role: string; plan_slug?: string; is_active: boolean }) => (
              <div key={u.id} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-indigo-600/30 flex items-center justify-center text-xs text-indigo-400 font-bold">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm text-white">{u.name}</p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded capitalize">
                    {u.plan_slug || 'free'}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded ${u.is_active ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>
                    {u.is_active ? 'Active' : 'Suspended'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
