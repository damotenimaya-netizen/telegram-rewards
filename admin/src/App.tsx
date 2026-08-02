import { Navigate, Route, Routes, Link, useLocation } from 'react-router-dom';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

const getAuthHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('admin-token')}` });

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem('admin-token');
  return token ? children : <Navigate to="/login" replace />;
}

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/admin/login`, { username, password });
      localStorage.setItem('admin-token', res.data.access_token);
      window.location.href = '/';
    } catch {
      setError('Invalid admin credentials');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <h1 className="text-2xl font-semibold">Admin Login</h1>
        <p className="mt-2 text-sm text-slate-400">Sign in to manage users, tasks, and withdrawals.</p>
        {error ? <div className="mt-4 rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-400">{error}</div> : null}
        <div className="mt-6 space-y-4">
          <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none" placeholder="Username" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none" placeholder="Password" />
          <button className="w-full rounded-2xl bg-cyan-600 px-4 py-3 font-medium text-white">Login</button>
        </div>
      </form>
    </div>
  );
}

function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get(`${API_BASE}/admin/stats`, { headers: getAuthHeaders() })
      .then((res) => setStats(res.data))
      .catch(() => setError('Unable to load dashboard stats.'))
      .finally(() => setLoading(false));
  }, []);

  const cards = useMemo(
    () => [
      { label: 'Total Users', value: stats?.totalUsers ?? '—' },
      { label: 'Total Tasks', value: stats?.totalTasks ?? '—' },
      { label: 'Pending Withdrawals', value: stats?.pendingWithdrawals ?? '—' },
      { label: 'Paid Withdrawals', value: stats?.paidWithdrawals ?? '—' },
      { label: 'Coins Distributed', value: stats?.coinsDistributed ?? '—' },
      { label: 'New Users Today', value: stats?.newUsersToday ?? '—' },
    ],
    [stats],
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <p className="mt-2 text-sm text-slate-400">Overview of the platform health.</p>
      </div>
      {loading ? <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 text-slate-400">Loading stats…</div> : null}
      {error ? <div className="rounded-3xl border border-rose-800 bg-rose-900/20 p-4 text-sm text-rose-300">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function UsersPage() {
  const [searchForm, setSearchForm] = useState({ telegramId: '', username: '' });
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);

  const loadUsers = async (telegramId = '', username = '') => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (telegramId) params.telegramId = telegramId;
      if (username) params.username = username;
      const res = await axios.get(`${API_BASE}/users`, { params, headers: getAuthHeaders() });
      setUsers(res.data);
    } finally {
      setLoading(false);
    }
  };

  const viewTransactions = async (user: any) => {
    setSelectedUser(user);
    setTransactionsLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/wallet/${user.telegramId}/transactions`, { headers: getAuthHeaders() });
      setTransactions(res.data.transactions || []);
    } finally {
      setTransactionsLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  return (
    <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Users</h2>
          <p className="text-sm text-slate-400">Search users by Telegram ID or username.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={searchForm.telegramId} onChange={(e) => setSearchForm({ ...searchForm, telegramId: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none" placeholder="Telegram ID" />
          <input value={searchForm.username} onChange={(e) => setSearchForm({ ...searchForm, username: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none" placeholder="Username" />
          <button onClick={() => loadUsers(searchForm.telegramId, searchForm.username)} className="rounded-2xl bg-cyan-600 px-4 py-3 text-white">Search</button>
        </div>
      </div>
      {loading ? <div className="text-sm text-slate-400">Loading users…</div> : null}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400">
              <th className="py-3">Name</th>
              <th className="py-3">Telegram ID</th>
              <th className="py-3">Wallet</th>
              <th className="py-3">Referrals</th>
              <th className="py-3">Withdrawals</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t border-slate-800">
                <td className="py-3">{user.firstName}</td>
                <td className="py-3">{user.telegramId}</td>
                <td className="py-3">{user.wallet?.coins ?? 0}</td>
                <td className="py-3">{user.wallet?.pending ?? 0}</td>
                <td className="py-3">{user.withdrawals?.length ?? 0}</td>
                <td className="py-3">
                  <button onClick={() => viewTransactions(user)} className="rounded-2xl border border-slate-700 px-3 py-2 text-sm">View Transactions</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedUser ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <h3 className="font-semibold">{selectedUser.firstName}'s transactions</h3>
          {transactionsLoading ? <div className="mt-3 text-sm text-slate-400">Loading transactions…</div> : null}
          <div className="mt-3 space-y-2">
            {transactions.length ? transactions.map((tx) => (
              <div key={tx.id} className="rounded-2xl border border-slate-800 p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span>{tx.description}</span>
                  <span className={tx.type === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'}>{tx.type === 'CREDIT' ? '+' : '-'}{tx.amount}</span>
                </div>
              </div>
            )) : <p className="text-sm text-slate-400">No transactions found.</p>}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', description: '', type: 'ONE_TIME', rewardCoins: '10', verificationMethod: '', status: 'ACTIVE' });
  const token = localStorage.getItem('admin-token');

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/tasks`, { headers: getAuthHeaders() });
      setTasks(res.data);
    } catch {
      setError('Unable to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTasks();
  }, []);

  const resetForm = () => {
    setEditingTaskId(null);
    setForm({ title: '', description: '', type: 'ONE_TIME', rewardCoins: '10', verificationMethod: '', status: 'ACTIVE' });
  };

  const saveTask = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: form.title,
        description: form.description,
        type: form.type,
        rewardCoins: Number(form.rewardCoins),
        verificationMethod: form.verificationMethod || undefined,
      };
      if (editingTaskId) {
        await axios.patch(`${API_BASE}/admin/tasks/${editingTaskId}`, { ...payload, status: form.status }, { headers: getAuthHeaders() });
      } else {
        await axios.post(`${API_BASE}/admin/tasks`, payload, { headers: getAuthHeaders() });
      }
      resetForm();
      await loadTasks();
    } catch {
      setError('Unable to save task.');
    }
  };

  const toggleTask = async (task: any) => {
    try {
      await axios.patch(`${API_BASE}/admin/tasks/${task.id}`, { status: task.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' }, { headers: getAuthHeaders() });
      await loadTasks();
    } catch {
      setError('Unable to update task status.');
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await axios.delete(`${API_BASE}/admin/tasks/${taskId}`, { headers: getAuthHeaders() });
      await loadTasks();
    } catch {
      setError('Unable to delete task.');
    }
  };

  const startEdit = (task: any) => {
    setEditingTaskId(task.id);
    setForm({
      title: task.title,
      description: task.description,
      type: task.type,
      rewardCoins: String(task.rewardCoins),
      verificationMethod: task.verificationMethod || '',
      status: task.status,
    });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={saveTask} className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{editingTaskId ? 'Edit Task' : 'Create Task'}</h2>
          {editingTaskId ? <button type="button" onClick={resetForm} className="text-sm text-slate-400">Cancel</button> : null}
        </div>
        {error ? <div className="mt-4 rounded-2xl border border-rose-800 bg-rose-900/20 p-3 text-sm text-rose-300">{error}</div> : null}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3" placeholder="Title" />
          <input value={form.rewardCoins} onChange={(e) => setForm({ ...form, rewardCoins: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3" placeholder="Reward coins" />
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3" placeholder="Description" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3">
            <option value="ONE_TIME">One Time</option>
            <option value="DAILY">Daily</option>
            <option value="VIDEO">Video</option>
            <option value="WEBSITE">Website</option>
            <option value="SOCIAL">Social</option>
          </select>
          <input value={form.verificationMethod} onChange={(e) => setForm({ ...form, verificationMethod: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3" placeholder="Verification method" />
          {editingTaskId ? <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3"><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select> : null}
        </div>
        <button className="mt-4 rounded-2xl bg-cyan-600 px-4 py-3 text-white">{editingTaskId ? 'Update Task' : 'Create Task'}</button>
      </form>

      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-xl font-semibold">Tasks</h2>
        {loading ? <div className="mt-4 text-sm text-slate-400">Loading tasks…</div> : null}
        <div className="mt-4 space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="rounded-2xl border border-slate-800 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{task.title}</p>
                  <p className="text-sm text-slate-400">{task.description}</p>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs">{task.status}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => toggleTask(task)} className="rounded-2xl border border-slate-700 px-3 py-2 text-sm">{task.status === 'ACTIVE' ? 'Disable' : 'Enable'}</button>
                <button onClick={() => startEdit(task)} className="rounded-2xl border border-slate-700 px-3 py-2 text-sm">Edit</button>
                <button onClick={() => deleteTask(task.id)} className="rounded-2xl border border-rose-700 px-3 py-2 text-sm text-rose-300">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/withdrawals`, { headers: getAuthHeaders() });
      setWithdrawals(res.data);
    } catch {
      setError('Unable to load withdrawals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const review = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await axios.patch(`${API_BASE}/withdrawals/${id}/review`, { status }, { headers: getAuthHeaders() });
      await load();
    } catch {
      setError('Unable to update withdrawal.');
    }
  };

  const pay = async (id: string) => {
    try {
      await axios.patch(`${API_BASE}/withdrawals/${id}/paid`, {}, { headers: getAuthHeaders() });
      await load();
    } catch {
      setError('Unable to mark withdrawal as paid.');
    }
  };

  return (
    <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">Withdrawals</h2>
      {error ? <div className="rounded-2xl border border-rose-800 bg-rose-900/20 p-3 text-sm text-rose-300">{error}</div> : null}
      {loading ? <div className="text-sm text-slate-400">Loading withdrawals…</div> : null}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400">
              <th className="py-3">User</th>
              <th className="py-3">Method</th>
              <th className="py-3">Amount</th>
              <th className="py-3">Status</th>
              <th className="py-3">Date</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {withdrawals.map((item) => (
              <tr key={item.id} className="border-t border-slate-800">
                <td className="py-3">{item.user?.firstName ?? item.userId}</td>
                <td className="py-3">{item.method}</td>
                <td className="py-3">{item.coins} / {item.etb}</td>
                <td className="py-3">{item.status}</td>
                <td className="py-3">{new Date(item.createdAt).toLocaleString()}</td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => review(item.id, 'APPROVED')} disabled={item.status !== 'PENDING'} className="rounded-2xl border border-emerald-700 px-3 py-2 text-emerald-300 disabled:opacity-50">Approve</button>
                    <button onClick={() => review(item.id, 'REJECTED')} disabled={item.status !== 'PENDING'} className="rounded-2xl border border-rose-700 px-3 py-2 text-rose-300 disabled:opacity-50">Reject</button>
                    <button onClick={() => pay(item.id)} disabled={item.status !== 'APPROVED'} className="rounded-2xl border border-cyan-700 px-3 py-2 text-cyan-300 disabled:opacity-50">Mark Paid</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const token = localStorage.getItem('admin-token');

  useEffect(() => {
    axios.get(`${API_BASE}/settings`, { headers: getAuthHeaders() }).then((res) => {
      setSettings(res.data);
      const initial = Object.fromEntries(res.data.map((item: any) => [item.key, item.value]));
      setDraft(initial);
    }).finally(() => setLoading(false)).catch(console.error);
  }, []);

  const save = async (key: string) => {
    setSavingKey(key);
    try {
      await axios.patch(`${API_BASE}/settings/${key}`, { value: draft[key] }, { headers: getAuthHeaders() });
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">Settings</h2>
      {loading ? <div className="text-sm text-slate-400">Loading settings…</div> : null}
      <div className="space-y-3">
        {settings.map((setting) => (
          <div key={setting.id} className="rounded-2xl border border-slate-800 p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-semibold">{setting.key}</p>
                <p className="text-sm text-slate-400">{setting.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <input value={draft[setting.key] ?? ''} onChange={(e) => setDraft({ ...draft, [setting.key]: e.target.value })} className="w-48 rounded-2xl border border-slate-700 bg-slate-800 px-3 py-2 outline-none" />
                <button onClick={() => save(setting.key)} className="rounded-2xl bg-cyan-600 px-3 py-2 text-white">{savingKey === setting.key ? 'Saving…' : 'Save'}</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Layout() {
  const location = useLocation();
  const links = [
    { to: '/', label: 'Dashboard' },
    { to: '/users', label: 'Users' },
    { to: '/tasks', label: 'Tasks' },
    { to: '/withdrawals', label: 'Withdrawals' },
    { to: '/settings', label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 w-72 border-r border-slate-800 bg-slate-900/80 p-6 backdrop-blur">
        <h1 className="text-xl font-semibold">Damo Rewards</h1>
        <p className="mt-2 text-sm text-slate-400">Admin Console</p>
        <nav className="mt-8 space-y-2">
          {links.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link key={link.to} to={link.to} className={`block rounded-2xl px-4 py-3 text-sm ${isActive ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="ml-72 p-8">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute><UsersPage /></ProtectedRoute>} />
          <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
          <Route path="/withdrawals" element={<ProtectedRoute><WithdrawalsPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return <Layout />;
}
