'use client';

import { useEffect, useState } from 'react';
import { StudioShell } from '@/components/StudioShell';
import { api } from '@/lib/api';
import { useToastStore } from '@/store/useToastStore';

export default function SettingsPage() {
  const pushToast = useToastStore((s) => s.push);
  const [dark, setDark] = useState(true);
  const [storageMb, setStorageMb] = useState(0);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
    api
      .getAdminOverview()
      .then((d) => {
        const stats = d.stats as Record<string, number> | undefined;
        if (stats?.storage_used_mb !== undefined) setStorageMb(stats.storage_used_mb);
      })
      .catch(() => {});
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('memorybook-theme', next ? 'dark' : 'light');
    pushToast({ type: 'info', title: `Switched to ${next ? 'Dark' : 'Light'} Mode` });
  };

  return (
    <StudioShell>
      <div className="flex flex-col gap-gutter-xl max-w-3xl">
        <header className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface">
            Studio Settings
          </h1>
          <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
            Manage your profile, appearance, local AI configuration, and archive storage.
          </p>
        </header>

        {/* Profile */}
        <section className="glass-card rounded-xl p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-royal-blue to-electric-purple flex items-center justify-center text-white font-headline text-title-lg">
              EV
            </div>
            <div>
              <h2 className="font-title text-title-lg text-slate-900 dark:text-dark-on-surface">Elena Vance</h2>
              <p className="font-body text-body-md text-slate-500 dark:text-dark-on-surface-variant">
                traveler@memorybook.local
              </p>
            </div>
          </div>
          <span className="px-gutter-md py-2 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/20 font-label text-label-sm text-slate-800 dark:text-dark-on-surface">
            Local Studio
          </span>
        </section>

        {/* Preferences */}
        <section className="glass-card rounded-xl p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-title text-title-md text-slate-900 dark:text-dark-on-surface">Dark Mode</div>
              <div className="font-body text-body-md text-slate-500 dark:text-dark-on-surface-variant">
                Deep abyssal navy glass studio theme
              </div>
            </div>
            <button
              type="button"
              onClick={toggleDark}
              className="px-3.5 py-1.5 rounded-full bg-royal-blue text-white font-label text-label-sm"
            >
              {dark ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="flex items-center justify-between pt-gutter-md border-t border-slate-200 dark:border-white/15">
            <div>
              <div className="font-title text-title-md text-slate-900 dark:text-dark-on-surface">Local AI Engine</div>
              <div className="font-body text-body-md text-slate-500 dark:text-dark-on-surface-variant">
                Ollama (Llama 3.2 + SmolVLM) with offline fallback
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-success/20 text-success font-label text-label-sm">Active</span>
          </div>

          <div className="flex items-center justify-between pt-gutter-md border-t border-slate-200 dark:border-white/15">
            <div>
              <div className="font-title text-title-md text-slate-900 dark:text-dark-on-surface">Language</div>
              <div className="font-body text-body-md text-slate-500 dark:text-dark-on-surface-variant">
                Captions &amp; studio interface
              </div>
            </div>
            <span className="font-label text-label-lg text-slate-900 dark:text-dark-on-surface">English (US)</span>
          </div>

          <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-slate-200 dark:border-white/15">
            <div className="flex items-center justify-between">
              <div className="font-title text-title-md text-slate-900 dark:text-dark-on-surface">Local Storage</div>
              <span className="font-mono text-mono-md text-royal-blue dark:text-aurora-cyan tabular-nums">
                {storageMb} MB used
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div className="w-1/6 h-full rounded-full bg-gradient-to-r from-royal-blue to-aurora-cyan" />
            </div>
          </div>
        </section>
      </div>
    </StudioShell>
  );
}
