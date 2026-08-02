import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../lib/api';
import { getTelegramId } from '../lib/telegram';

export default function InvitePage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const telegramId = getTelegramId();
    if (!telegramId) {
      console.error('Telegram user not available');
      return;
    }

    axios
      .get(`${API_BASE}/users/${telegramId}`)
      .then((res) => setUser(res.data))
      .catch(console.error);
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6">
      <h1 className="text-3xl font-bold">Invite</h1>
      <div className="mt-6 space-y-4">
        <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/80">
          <p className="text-sm text-slate-500">Referral Link</p>
          <div className="mt-3 rounded-3xl bg-slate-50 p-4 text-slate-900">{`https://t.me/your_bot?start=${user?.referralCode || 'your-code'}`}</div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/80">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Referral Code</p>
              <p className="mt-2 text-xl font-semibold">{user?.referralCode ?? '---'}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Friends Invited</p>
              <p className="mt-2 text-xl font-semibold">{user?.wallet?.referrals ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/80">
          <p className="text-sm text-slate-500">Referral Earnings</p>
          <p className="mt-3 text-3xl font-semibold">{user?.wallet?.coins ?? 0} coins</p>
        </div>
      </div>
    </div>
  );
}
