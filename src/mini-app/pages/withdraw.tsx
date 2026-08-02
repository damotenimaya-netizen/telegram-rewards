import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../lib/api';
import { getTelegramId } from '../lib/telegram';

export default function WithdrawPage() {
  const [method, setMethod] = useState('Telebirr');
  const [account, setAccount] = useState('');
  const [coins, setCoins] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [wallet, setWallet] = useState<any>(null);

  useEffect(() => {
    const telegramId = getTelegramId();
    if (!telegramId) {
      console.error('Telegram user not available');
      return;
    }

    axios
      .get(`${API_BASE}/wallet/${telegramId}`)
      .then((res) => setWallet(res.data))
      .catch(console.error);
  }, []);

  const submit = async () => {
    setSubmitting(true);
    try {
      const telegramId = getTelegramId();
      if (!telegramId) {
        throw new Error('Telegram user not available');
      }

      await axios.post(`${API_BASE}/withdrawals/request`, {
        userId: telegramId,
        coins,
        method,
        account,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6">
      <h1 className="text-3xl font-bold">Withdraw</h1>
      <div className="mt-6 space-y-5 rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/80">
        <div>
          <p className="text-sm text-slate-500">Balance</p>
          <p className="mt-2 text-3xl font-semibold">{wallet ? `${wallet.coins} coins` : '---'}</p>
        </div>

        <div className="rounded-3xl border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Choose</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {['Telebirr', 'CBE'].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setMethod(option)}
                className={`rounded-3xl border px-4 py-3 text-left ${method === option ? 'border-cyan-600 bg-cyan-50 text-cyan-700' : 'border-slate-200 bg-white text-slate-700'}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-600">Enter Account</label>
          <input
            value={account}
            onChange={(e) => setAccount(e.target.value)}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-cyan-500"
            placeholder="Account or wallet ID"
          />
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-600">Amount</label>
          <input
            type="number"
            value={coins}
            onChange={(e) => setCoins(Number(e.target.value))}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-cyan-500"
            placeholder="Coins to withdraw"
          />
        </div>

        <button
          onClick={submit}
          disabled={submitting || !account || coins <= 0}
          className="w-full rounded-3xl bg-cyan-600 px-4 py-3 text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Requesting...' : 'Request Withdrawal'}
        </button>
      </div>
    </div>
  );
}
