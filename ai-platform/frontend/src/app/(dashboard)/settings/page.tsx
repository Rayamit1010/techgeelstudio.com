'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { User, Key, Trash2, Save } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const { data: usage } = useQuery({
    queryKey: ['usage'],
    queryFn: () => api.get('/user/usage').then((r) => r.data),
  });

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', { name });
      updateUser({ name: data.name });
      toast.success('Profile updated');
    } catch {
      toast.error('Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <section className="bg-gray-900 border border-white/5 rounded-xl p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-4 h-4 text-indigo-400" />
          <h2 className="font-semibold text-white">Profile</h2>
        </div>

        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-2xl font-bold text-white">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-white font-medium">{user?.name}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="inline-block mt-1 text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded capitalize">
              {user?.role} account
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Display name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input
              value={user?.email || ''}
              disabled
              className="w-full bg-gray-800/50 border border-white/5 rounded-lg px-3 py-2.5 text-gray-500 text-sm cursor-not-allowed"
            />
          </div>
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </section>

      {/* Usage */}
      <section className="bg-gray-900 border border-white/5 rounded-xl p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Key className="w-4 h-4 text-violet-400" />
          <h2 className="font-semibold text-white">Usage (last 30 days)</h2>
        </div>
        {usage?.usage?.length ? (
          <div className="space-y-2">
            {usage.usage.map((u: { provider: string; model: string; calls: number; total_tokens: number }) => (
              <div key={`${u.provider}-${u.model}`} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-sm text-white">{u.model}</p>
                  <p className="text-xs text-gray-500 capitalize">{u.provider}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-white">{u.calls} calls</p>
                  <p className="text-xs text-gray-500">{parseInt(String(u.total_tokens)).toLocaleString()} tokens</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No usage data yet</p>
        )}
      </section>

      {/* Danger zone */}
      <section className="bg-red-950/20 border border-red-900/30 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-2">
          <Trash2 className="w-4 h-4 text-red-400" />
          <h2 className="font-semibold text-red-400">Danger Zone</h2>
        </div>
        <p className="text-sm text-gray-400 mb-4">
          Permanently delete your account and all associated data. This cannot be undone.
        </p>
        <button
          onClick={() => toast.error('Contact support to delete your account')}
          className="text-sm text-red-400 border border-red-900/50 hover:bg-red-950/40 px-4 py-2 rounded-lg transition-colors"
        >
          Delete Account
        </button>
      </section>
    </div>
  );
}
