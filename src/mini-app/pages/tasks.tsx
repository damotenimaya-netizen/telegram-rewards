import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../lib/api';
import { getTelegramId } from '../lib/telegram';

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get(`${API_BASE}/tasks`)
      .then((res) => setTasks(res.data))
      .catch(console.error);
  }, []);

  const completeTask = async (taskId: string) => {
    const telegramId = getTelegramId();
    if (!telegramId) {
      console.error('Telegram user not available');
      return;
    }

    setLoadingId(taskId);
    try {
      await axios.post(`${API_BASE}/tasks/${taskId}/complete`, { telegramId });
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6">
      <h1 className="text-3xl font-bold">Tasks</h1>
      <p className="mt-2 text-slate-500">Complete tasks and earn coins.</p>

      <div className="mt-6 space-y-4">
        {tasks.map((task) => (
          <div key={task.id} className="rounded-3xl bg-white p-5 shadow-lg shadow-slate-200/70">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">{task.type}</p>
                <h2 className="mt-2 text-xl font-semibold">{task.title}</h2>
                <p className="mt-2 text-slate-600">{task.description}</p>
              </div>
              <div className="rounded-3xl bg-slate-100 px-4 py-3 text-right">
                <p className="text-sm text-slate-500">Reward</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">+{task.rewardCoins}</p>
              </div>
            </div>
            <button
              onClick={() => completeTask(task.id)}
              disabled={loadingId === task.id}
              className="mt-6 w-full rounded-3xl bg-cyan-600 px-4 py-3 text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingId === task.id ? 'Submitting...' : 'Complete'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
