import type { AppProps } from 'next/app';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import '../styles/globals.css';
import { API_BASE } from '../lib/api';
import { getTelegramWebApp } from '../lib/telegram';

export default function App({ Component, pageProps }: AppProps) {
  const [authState, setAuthState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const webApp = getTelegramWebApp();
    if (!webApp) {
      setAuthState('ready');
      return;
    }

    webApp.ready();
    webApp.expand();

    if (!webApp.initData) {
      setAuthState('ready');
      return;
    }

    axios
      .post(`${API_BASE}/users/auth/telegram`, { initData: webApp.initData })
      .then((res) => {
        if (res.data?.user) {
          window.localStorage.setItem('telegram-user', JSON.stringify(res.data.user));
        }
        setAuthState('ready');
      })
      .catch((error) => {
        console.error('Telegram auth failed', error);
        setAuthState('error');
      });
  }, []);

  return (
    <Layout>
      <Component {...pageProps} authState={authState} />
    </Layout>
  );
}
