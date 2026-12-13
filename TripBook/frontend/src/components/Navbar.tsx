'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Moon, Sparkles, Sun } from 'lucide-react';

export function Navbar() {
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
    <header className="sticky top-4 z-50 max-w-7xl mx-auto px-gutter-md sm:px-gutter-xl w-full">
      <nav className="rounded-full bg-white/85 dark:bg-dark-surface-container-low/80 backdrop-blur-2xl border border-slate-200/80 dark:border-white/20 px-gutter-lg py-3 flex items-center justify-between gap-gutter-md shadow-[0_20px_50px_rgba(5,8,22,0.2)] dark:shadow-[0_20px_50px_rgba(5,8,22,0.5)]">
        <Link href="/" className="flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-full bg-gradient-to-br from-royal-blue via-electric-purple to-aurora-cyan flex items-center justify-center text-white">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="font-headline text-title-lg text-slate-900 dark:text-dark-on-surface tracking-tight">
            MemoryBook AI
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-gutter-xl">
          <a href="/#ai-workflow" className="font-label text-label-lg text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-900 dark:hover:text-dark-on-surface transition-colors">
            How AI Works
          </a>
          <a href="/#features" className="font-label text-label-lg text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-900 dark:hover:text-dark-on-surface transition-colors">
            Features
          </a>
          <a href="/#destinations" className="font-label text-label-lg text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-900 dark:hover:text-dark-on-surface transition-colors">
            Destinations
          </a>
          <a href="/#pricing" className="font-label text-label-lg text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-900 dark:hover:text-dark-on-surface transition-colors">
            Pricing
          </a>
          <a href="/#stories" className="font-label text-label-lg text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-900 dark:hover:text-dark-on-surface transition-colors">
            Stories
          </a>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/20 flex items-center justify-center text-slate-700 dark:text-dark-on-surface hover:bg-slate-200 dark:hover:bg-white/20 transition-colors"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link
            href="/dashboard"
            className="hidden sm:inline-block px-gutter-md py-2 rounded-full font-label text-label-lg text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-900 dark:hover:text-dark-on-surface transition-colors"
          >
            Studio
          </Link>
          <Link
            href="/create"
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-royal-blue text-white shadow-[0_12px_30px_rgba(37,99,235,0.35)] hover:bg-light-primary transition-colors duration-state-change"
          >
            <Sparkles className="h-4 w-4" />
            <span className="font-label text-label-lg">Create My Book</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
