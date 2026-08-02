import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../lib/api';
import { getTelegramId } from '../lib/telegram';

export default function WalletPage() {
  const [wallet, setWallet] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const telegramId = getTelegramId();
      if (!telegramId) {
        console.error('Telegram user not available');
        return;
      }

      const [walletRes, txRes] = await Promise.all([
        axios.get(`${API_BASE}/wallet/${telegramId}`),
        axios.get(`${API_BASE}/wallet/${telegramId}/transactions`),
      ]);
      setWallet(walletRes.data);
      setTransactions(txRes.data.transactions || []);
    }

    load().catch(console.error);
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6">
      <h1 className="text-3xl font-bold">Wallet</h1>
      <div className="mt-6 space-y-4">
        <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/80">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Available Coins</p>
              <p className="mt-2 text-2xl font-semibold">{wallet?.coins ?? '---'}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Pending Coins</p>
              <p className="mt-2 text-2xl font-semibold">{wallet?.pending ?? '---'}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Withdrawn Coins</p>
              <p className="mt-2 text-2xl font-semibold">{wallet?.withdrawn ?? '---'}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/80">
          <h2 className="text-xl font-semibold">Transaction History</h2>
          <div className="mt-4 space-y-3">
            {transactions.length ? (
              transactions.map((tx: any) => (
                <div key={tx.id} className="rounded-3xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{tx.description}</p>
                      <p className="text-sm text-slate-500">{new Date(tx.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={`font-semibold ${tx.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {tx.type === 'CREDIT' ? '+' : '-'}{tx.amount}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-3xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
                No transactions yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
