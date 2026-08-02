import Link from 'next/link';
import { useRouter } from 'next/router';
import { ReactNode } from 'react';

const tabs = [
  { href: '/', label: 'Home', emoji: '🏠' },
  { href: '/tasks', label: 'Tasks', emoji: '📋' },
  { href: '/wallet', label: 'Wallet', emoji: '💰' },
  { href: '/invite', label: 'Invite', emoji: '👥' },
  { href: '/profile', label: 'Profile', emoji: '👤' },
];

export default function Layout({ children }: { children: ReactNode }) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <main className="pb-24">{children}</main>

      <footer className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
          {tabs.map((tab) => {
            const isActive = router.pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-1 flex-col items-center rounded-3xl px-3 py-2 text-sm transition ${
                  isActive ? 'bg-cyan-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{tab.emoji}</span>
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </footer>
    </div>
  );
}
