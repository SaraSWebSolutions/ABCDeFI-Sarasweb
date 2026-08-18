import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Bell, CheckCircle2, ChevronLeft, ChevronRight, LogIn, RefreshCw, Search, Shield, UserCog, Users, XCircle } from 'lucide-react';

type AdminSession = { token: string; admin: { id: string; name: string; email: string; role: string } };
type User = { _id: string; name?: string; email?: string; country?: string; walletAddress?: string; isKYC?: boolean; kycStatus?: string; isSuspended?: boolean; createdAt?: string };

type Dashboard = { users: number; verifiedUsers: number; suspendedUsers: number; pendingKyc: number; admins: number; notifications: number; generatedAt: string; recentUsers: User[] };

const sessionKey = 'abcdefi_admin_session';
const readSession = (): AdminSession | null => { try { const raw = localStorage.getItem(sessionKey); return raw ? JSON.parse(raw) : null; } catch { return null; } };

async function request<T>(url: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data as T;
}

export const AdminPortalEngine: React.FC = () => {
  const [session, setSession] = useState<AdminSession | null>(readSession);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<'name' | 'email' | 'createdAt'>('createdAt');
  const [sortAsc, setSortAsc] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'suspended'>('all');
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [settingKey, setSettingKey] = useState('platformFee');
  const [settingValue, setSettingValue] = useState('0.25');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const limit = 25;

  const logout = () => { localStorage.removeItem(sessionKey); setSession(null); setDashboard(null); setUsers([]); };

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setLoginError('');
    try {
      const data = await request<{ success: boolean; token: string; admin: AdminSession['admin'] }>('/api/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      const next = { token: data.token, admin: data.admin }; setSession(next); localStorage.setItem(sessionKey, JSON.stringify(next));
    } catch (err: any) { setLoginError(err.message || 'Unable to sign in'); }
    finally { setLoading(false); }
  };

  const loadDashboard = useCallback(async () => {
    if (!session) return; setLoading(true);
    try { const data = await request<{ data: Dashboard }>('/api/admin/dashboard', {}, session.token); setDashboard(data.data); }
    catch (err: any) { setNotice({ type: 'error', text: err.message }); if (/token|administrator|unauthorized/i.test(err.message)) logout(); }
    finally { setLoading(false); }
  }, [session]);

  const loadUsers = useCallback(async () => {
    if (!session) return;
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), search });
      if (filter === 'suspended') params.set('status', 'suspended'); else if (filter === 'approved' || filter === 'pending' || filter === 'rejected') params.set('kycStatus', filter);
      const data = await request<{ data: User[]; pagination: { total: number } }>(`/api/admin/user?${params}`, {}, session.token);
      setUsers(data.data); setTotalUsers(data.pagination.total);
    } catch (err: any) { setNotice({ type: 'error', text: err.message }); }
  }, [session, page, search, filter]);

  const loadSettings = useCallback(async () => {
    if (!session) return;
    try { const data = await request<{ data: Record<string, unknown> }>('/api/admin/system/settings', {}, session.token); setSettings(data.data); }
    catch (err: any) { setNotice({ type: 'error', text: err.message }); }
  }, [session]);

  useEffect(() => { loadDashboard(); loadSettings(); }, [loadDashboard, loadSettings]);
  useEffect(() => { loadUsers(); }, [loadUsers]);

  useEffect(() => {
    if (!session || typeof EventSource === 'undefined') return;
    // SSE cannot set Authorization headers; use a short-lived token query only for admin events.
    // The backend currently requires a bearer token, so polling remains the reliable fallback.
    const timer = window.setInterval(() => { loadDashboard(); loadUsers(); }, 30000);
    return () => window.clearInterval(timer);
  }, [session, loadDashboard, loadUsers]);

  const sortedUsers = useMemo(() => [...users].sort((a, b) => {
    const av = String(a[sort] || '').toLowerCase(); const bv = String(b[sort] || '').toLowerCase();
    return (av.localeCompare(bv)) * (sortAsc ? 1 : -1);
  }), [users, sort, sortAsc]);

  const updateUser = async (id: string, patch: Partial<User>) => {
    if (!session) return;
    try { await request(`/api/admin/user/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }, session.token); setNotice({ type: 'success', text: 'User updated successfully' }); await loadUsers(); await loadDashboard(); }
    catch (err: any) { setNotice({ type: 'error', text: err.message }); }
  };

  const resetPassword = async (id: string) => {
    const next = window.prompt('Enter a temporary password (minimum 8 characters):'); if (!next || next.length < 8 || !session) return;
    try { await request(`/api/admin/user/${id}/reset-password`, { method: 'POST', body: JSON.stringify({ password: next }) }, session.token); setNotice({ type: 'success', text: 'Password reset successfully' }); }
    catch (err: any) { setNotice({ type: 'error', text: err.message }); }
  };

  const deleteUser = async (id: string) => {
    if (!session || !window.confirm('Permanently delete this user? This cannot be undone.')) return;
    try { await request(`/api/admin/user/${id}`, { method: 'DELETE' }, session.token); setNotice({ type: 'success', text: 'User deleted' }); await loadUsers(); await loadDashboard(); }
    catch (err: any) { setNotice({ type: 'error', text: err.message }); }
  };

  const saveSetting = async () => {
    if (!session || !settingKey.trim()) return;
    try { await request('/api/admin/system/settings', { method: 'PATCH', body: JSON.stringify({ [settingKey.trim()]: settingValue }) }, session.token); setNotice({ type: 'success', text: 'Setting saved to the database' }); await loadSettings(); }
    catch (err: any) { setNotice({ type: 'error', text: err.message }); }
  };

  const broadcast = async (e: React.FormEvent) => {
    e.preventDefault(); if (!session) return;
    try { await request('/api/admin/system/broadcast', { method: 'POST', body: JSON.stringify({ title: broadcastTitle, message: broadcastMessage, type: 'System' }) }, session.token); setBroadcastTitle(''); setBroadcastMessage(''); setNotice({ type: 'success', text: 'Notification broadcast to current users' }); await loadDashboard(); }
    catch (err: any) { setNotice({ type: 'error', text: err.message }); }
  };

  if (!session) return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <form onSubmit={login} className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
        <div><div className="inline-flex p-3 rounded-xl bg-indigo-500/10 text-indigo-400"><Shield /></div><h2 className="text-2xl font-bold mt-4">Administrator Sign In</h2><p className="text-sm text-slate-400 mt-1">Privileged operations require an administrator JWT.</p></div>
        <input aria-label="Admin email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm" />
        <input aria-label="Admin password" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm" />
        {loginError && <div role="alert" className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3">{loginError}</div>}
        <button disabled={loading} className="w-full rounded-xl py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 flex items-center justify-center gap-2">{loading ? <RefreshCw className="animate-spin w-4 h-4" /> : <LogIn className="w-4 h-4" />} Sign in</button>
      </form>
    </div>
  );

  const cards = dashboard ? [
    ['Users', dashboard.users, Users], ['KYC Approved', dashboard.verifiedUsers, CheckCircle2], ['Pending KYC', dashboard.pendingKyc, Activity], ['Suspended', dashboard.suspendedUsers, XCircle], ['Admins', dashboard.admins, Shield], ['Notifications', dashboard.notifications, Bell],
  ] as const : [];

  return (
    <section className="space-y-6" aria-label="Admin dashboard">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">ABCDeFi Admin Control Center</h1><p className="text-sm text-slate-400">Live database-backed administration and operational controls.</p></div>
        <div className="flex items-center gap-2"><span className="text-xs text-slate-400">{session.admin.email}</span><button onClick={loadDashboard} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700" aria-label="Refresh dashboard"><RefreshCw className={loading ? 'animate-spin' : ''} size={16} /></button><button onClick={logout} className="px-3 py-2 rounded-lg bg-rose-500/10 text-rose-300 text-sm">Logout</button></div>
      </header>
      {notice && <div role="status" className={`rounded-xl p-3 text-sm ${notice.type === 'success' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'}`}>{notice.text}</div>}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {cards.map(([label, value, Icon]) => <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4"><Icon size={18} className="text-indigo-400" /><div className="text-2xl font-bold mt-3">{value}</div><div className="text-xs text-slate-400">{label}</div></div>)}
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex flex-wrap gap-3 items-center justify-between"><h2 className="font-semibold">User Management</h2><div className="flex gap-2"><div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input value={search} onChange={e => { setPage(1); setSearch(e.target.value); }} placeholder="Search users" className="pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm" /></div><select value={filter} onChange={e => { setPage(1); setFilter(e.target.value as any); }} className="rounded-lg bg-slate-950 border border-slate-800 text-sm"><option value="all">All</option><option value="pending">KYC Pending</option><option value="approved">KYC Approved</option><option value="rejected">KYC Rejected</option><option value="suspended">Suspended</option></select></div></div>
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-950 text-slate-400"><tr>{[['name','User'],['email','Email'],['createdAt','Created']].map(([key,label]) => <th key={key} className="text-left p-3"><button onClick={() => { const k = key as any; setSortAsc(sort === k ? !sortAsc : true); setSort(k); }}>{label}</button></th>)}<th className="p-3 text-left">KYC</th><th className="p-3 text-left">Status</th><th className="p-3">Actions</th></tr></thead><tbody>{sortedUsers.map(u => <tr key={u._id} className="border-t border-slate-800/70"><td className="p-3 font-medium">{u.name || 'Unnamed'}</td><td className="p-3 text-slate-400">{u.email || '—'}</td><td className="p-3 text-slate-400">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td><td className="p-3"><select value={u.kycStatus || (u.isKYC ? 'approved' : 'pending')} onChange={e => updateUser(u._id, { kycStatus: e.target.value, isKYC: e.target.value === 'approved' })} className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs"><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></td><td className="p-3"><button onClick={() => updateUser(u._id, { isSuspended: !u.isSuspended })} className={u.isSuspended ? 'text-rose-300' : 'text-emerald-300'}>{u.isSuspended ? 'Suspended' : 'Active'}</button></td><td className="p-3"><div className="flex gap-1 justify-end"><button onClick={() => resetPassword(u._id)} title="Reset password" className="p-2 rounded bg-slate-800"><UserCog size={14} /></button><button onClick={() => deleteUser(u._id)} title="Delete user" className="p-2 rounded bg-rose-500/10 text-rose-300">×</button></div></td></tr>)}</tbody></table></div>
          <div className="p-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400"><span>{totalUsers} total users</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-2 rounded bg-slate-800 disabled:opacity-40"><ChevronLeft size={15} /></button><span className="px-2 py-2">Page {page}</span><button disabled={page * limit >= totalUsers} onClick={() => setPage(p => p + 1)} className="p-2 rounded bg-slate-800 disabled:opacity-40"><ChevronRight size={15} /></button></div></div>
        </div>

        <aside className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5"><h2 className="font-semibold mb-4">System Configuration</h2><div className="space-y-3"><input value={settingKey} onChange={e => setSettingKey(e.target.value)} placeholder="Setting key" className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-sm" /><input value={settingValue} onChange={e => setSettingValue(e.target.value)} placeholder="Value" className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-sm" /><button onClick={saveSetting} className="w-full rounded-lg bg-indigo-600 py-2 text-sm">Save setting</button></div><pre className="mt-4 text-[10px] text-slate-500 overflow-auto max-h-40">{JSON.stringify(settings, null, 2)}</pre></div>
          <form onSubmit={broadcast} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"><h2 className="font-semibold">Broadcast Notification</h2><input required value={broadcastTitle} onChange={e => setBroadcastTitle(e.target.value)} placeholder="Title" className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-sm" /><textarea required value={broadcastMessage} onChange={e => setBroadcastMessage(e.target.value)} placeholder="Message" rows={4} className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-sm" /><button className="w-full rounded-lg bg-emerald-600 py-2 text-sm">Broadcast to users</button></form>
        </aside>
      </div>
    </section>
  );
};

export default AdminPortalEngine;
