declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData?: string;
        initDataUnsafe?: {
          user?: {
            id?: number;
            first_name?: string;
            last_name?: string;
            username?: string;
            language_code?: string;
          };
        };
        ready: () => void;
        expand: () => void;
        close: () => void;
        sendData: (data: string) => void;
        colorScheme: string;
        themeParams?: Record<string, unknown>;
        platform?: string;
      };
    };
  }
}

export interface TelegramUser {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

export function getTelegramWebApp() {
  return typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;
}

export function getTelegramUser() {
  const webApp = getTelegramWebApp();
  return webApp?.initDataUnsafe?.user;
}

export function getStoredTelegramUser() {
  if (typeof window === 'undefined') return null;
  const stored = window.localStorage.getItem('telegram-user');
  if (stored) {
    try {
      return JSON.parse(stored) as TelegramUser;
    } catch {
      return null;
    }
  }
  return getTelegramUser();
}

export function getTelegramId() {
  const user = getStoredTelegramUser();
  return user?.id ? `${user.id}` : null;
}
