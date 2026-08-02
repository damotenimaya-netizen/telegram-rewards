import 'dotenv/config';

const base = process.env.BACKEND_URL || 'http://localhost:3000';
const f = globalThis.fetch;

(async () => {
  try {
    const health = await f(`${base}/health`);
    console.log('HEALTH', health.status, await health.text());

    const telegramId = Date.now().toString();
    console.log('REGISTER', telegramId);
    const reg = await f(`${base}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ telegramId: Number(telegramId), username: 'release_test', firstName: 'Release', lastName: 'Test' }),
    });
    console.log('REGISTER_STATUS', reg.status);
    const regJson = await reg.json();
    console.log('REGISTER_BODY', JSON.stringify(regJson));

    const userRes = await f(`${base}/users/${telegramId}`);
    console.log('GET_USER', userRes.status, await userRes.text());

    const walletRes = await f(`${base}/wallet/${telegramId}`);
    console.log('GET_WALLET', walletRes.status, await walletRes.text());

    const txRes = await f(`${base}/wallet/${telegramId}/transactions`);
    console.log('GET_TX', txRes.status, await txRes.text());

    const tasksList = await f(`${base}/tasks`);
    console.log('TASKS', tasksList.status, await tasksList.text());
  } catch (e) {
    console.error('ERR', e);
    process.exit(1);
  }
})();