import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../lib/api';
import { getTelegramId } from '../lib/telegram';

export default function ProfilePage() {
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
      <h1 className="text-3xl font-bold">Profile</h1>

      <div className="mt-6 space-y-4 rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/80">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-slate-500">Telegram Name</p>
            <p className="mt-2 text-xl font-semibold">{user?.firstName ?? '---'}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Telegram ID</p>
            <p className="mt-2 text-xl font-semibold">{user?.telegramId ?? '---'}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Referral Code</p>
            <p className="mt-2 text-xl font-semibold">{user?.referralCode ?? '---'}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Member Since</p>
            <p className="mt-2 text-xl font-semibold">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '---'}</p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Settings</p>
          <p className="mt-2 text-slate-700">Use the backend admin dashboard to configure referral and withdrawal settings.</p>
        </div>
      </div>
    </div>
  );
}
