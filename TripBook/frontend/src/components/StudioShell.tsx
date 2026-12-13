'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookMarked,
  BookOpen,
  LayoutDashboard,
  Moon,
  Palette,
  Settings,
  ShieldCheck,
  Sun,
  Truck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/my-books', label: 'My Books', icon: BookMarked },
  { href: '/templates', label: 'Templates', icon: Palette },
  { href: '/orders', label: 'Orders', icon: Truck },
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '/admin', label: 'Admin', icon: ShieldCheck },
];

export function StudioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('memorybook-theme');
    const isDark = saved ? saved === 'dark' : true;
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('memorybook-theme', next ? 'dark' : 'light');
  };

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-dark-surface relative overflow-x-hidden">
      {/* Ambient Aurora Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 left-64 w-96 h-96 rounded-full bg-royal-blue/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-electric-purple/15 blur-3xl" />
      </div>

      {/* Frosted Glass Sidebar (Desktop) */}
      <aside className="hidden md:flex relative z-20 w-64 shrink-0 min-h-screen bg-white/80 dark:bg-dark-surface-container-low/80 backdrop-blur-2xl border-r border-slate-200 dark:border-white/15 p-gutter-lg flex-col justify-between">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center justify-between px-2">
            <Link href="/" className="flex items-center gap-gutter-sm">
              <span className="w-9 h-9 rounded-full bg-gradient-to-br from-royal-blue via-electric-purple to-aurora-cyan flex items-center justify-center text-white">
                <BookOpen className="h-4 w-4" />
              </span>
              <span className="font-headline text-title-lg text-slate-900 dark:text-dark-on-surface">
                MemoryBook
              </span>
            </Link>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-900 dark:hover:text-white"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <nav aria-label="Studio Navigation" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-full font-label text-label-lg transition-colors',
                    active
                      ? 'bg-royal-blue text-white shadow-[0_8px_24px_rgba(37,99,235,0.35)]'
                      : 'text-slate-600 dark:text-dark-on-surface-variant hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-dark-on-surface'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card */}
        <div className="rounded-xl bg-slate-100/80 dark:bg-white/10 border border-slate-200 dark:border-white/15 p-gutter-md flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-royal-blue to-electric-purple flex items-center justify-center text-white font-headline text-title-md shrink-0">
            EV
          </div>
          <div className="min-w-0">
            <div className="font-label text-label-lg text-slate-900 dark:text-dark-on-surface truncate">
              Elena Vance
            </div>
            <div className="font-label text-label-sm text-aurora-cyan">Collector Member</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        {/* Mobile Top Bar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-white/15 bg-white/80 dark:bg-dark-surface-container-low/80 backdrop-blur-xl">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-royal-blue to-electric-purple flex items-center justify-center text-white">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="font-headline text-title-md text-slate-900 dark:text-dark-on-surface">
              MemoryBook AI
            </span>
          </Link>
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex-1 p-gutter-md sm:p-gutter-xl max-w-6xl w-full">{children}</div>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 dark:bg-dark-surface-container-low/95 backdrop-blur-2xl border-t border-slate-200 dark:border-white/15 flex items-center justify-around py-2 px-2">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold',
                active ? 'text-royal-blue dark:text-aurora-cyan' : 'text-slate-500 dark:text-dark-on-surface-variant'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
