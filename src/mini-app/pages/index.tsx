import Link from 'next/link';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../lib/api';
import { getTelegramUser } from '../lib/telegram';

export default function Home({ authState }: { authState: 'loading' | 'ready' | 'error' }) {
  const [user, setUser] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const telegramUser = getTelegramUser();
      const telegramId = telegramUser?.id ? `${telegramUser.id}` : '123456789';
      setLoading(true);
      setError(null);

      try {
        const [userRes, walletRes, tasksRes] = await Promise.all([
          axios.get(`${API_BASE}/users/${telegramId}`),
          axios.get(`${API_BASE}/wallet/${telegramId}`),
          axios.get(`${API_BASE}/tasks`),
        ]);
        setUser(userRes.data);
        setWallet(walletRes.data);
        setTasks(tasksRes.data.slice(0, 3));
      } catch (err) {
        setError('Unable to load your dashboard right now.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  return (
    <div>
      {authState === 'loading' && (
        <div className="mx-auto max-w-3xl px-4 pt-6">
          <div className="rounded-3xl bg-white p-6 text-center text-slate-600 shadow-lg">Connecting to Telegram…</div>
        </div>
      )}

      {authState === 'error' && (
        <div className="mx-auto max-w-3xl px-4 pt-6">
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700 shadow-lg">
            Telegram session could not be verified. Please reopen the app from Telegram.
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-cyan-500 to-violet-500 p-5 text-white">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm opacity-80">Hello, {user?.firstName || 'there'} 👋</p>
          <h1 className="mt-3 text-3xl font-bold">Your rewards dashboard</h1>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 pt-6">
        {loading && (
          <div className="mb-6 rounded-3xl bg-white p-6 text-center text-slate-600 shadow-lg">Loading your rewards…</div>
        )}

        {error && !loading && (
          <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700 shadow-lg">
            {error}
          </div>
        )}

        <section className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/80">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm text-slate-500">Wallet Balance</p>
              <p className="mt-2 text-4xl font-semibold">{wallet ? `${wallet.coins} coins` : '---'}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Today's Tasks</p>
                <p className="mt-2 text-xl font-semibold">{tasks.length}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Referral Count</p>
                <p className="mt-2 text-xl font-semibold">{user?.wallet?.referrals ?? 0}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Pending Withdrawal</p>
                <p className="mt-2 text-xl font-semibold">{wallet ? `${wallet.pending} coins` : '---'}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/80">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Activity</h2>
            <Link href="/wallet" className="text-sm text-cyan-600">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {wallet?.transactions?.slice(0, 3).length ? (
              wallet.transactions.slice(0, 3).map((transaction: any) => (
                <div key={transaction.id} className="rounded-3xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{transaction.description}</p>
                      <p className="text-sm text-slate-500">{new Date(transaction.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={`font-semibold ${transaction.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {transaction.type === 'CREDIT' ? '+' : '-'}{transaction.amount}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-3xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
                Your recent activity will appear here.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
