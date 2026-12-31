import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Grid, Menu, Sun, Terminal, X } from 'lucide-react';
import {
  ACCENT_OPTIONS,
  AccentOption,
  CONTACT_DATA,
  NAV_LINKS,
  ThemeMode,
} from '../data/portfolioData';

interface NavbarProps {
  activeSection: string;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  accent: AccentOption;
  setAccent: (a: AccentOption) => void;
  onOpenPalette: () => void;
}

export function Navbar({
  activeSection,
  theme,
  setTheme,
  accent,
  setAccent,
  onOpenPalette,
}: NavbarProps) {
  const [accentMenuOpen, setAccentMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    if (id === 'index') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className="sticky top-0 z-40 border-b border-hairline backdrop-blur-md transition-colors"
      style={{ backgroundColor: 'var(--nav-bg)' }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Left: Pulsing dot + Brand */}
        <button
          type="button"
          onClick={() => scrollToSection('index')}
          className="group flex items-center gap-2.5 text-left"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span
              className="keep-round absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            <span
              className="keep-round relative inline-flex h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: 'var(--accent)' }}
            />
          </span>
          <span className="font-mono text-xs font-semibold tracking-tight text-ink sm:text-sm">
            tusharagrawal.ai
          </span>
        </button>

        {/* Center: Monospace Nav Links */}
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className={`relative py-1 font-mono text-xs uppercase tracking-[0.08em] transition-colors ${
                  isActive ? 'font-semibold text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-dot"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="keep-round absolute -bottom-1.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Utility Cluster */}
        <div className="flex items-center gap-2">
          {/* Cmd+K Pill */}
          <button
            type="button"
            onClick={onOpenPalette}
            className="blueprint-border hidden items-center gap-1 rounded-full border border-hairline bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-ink transition-colors hover:border-ink sm:inline-flex"
            aria-label="Open command palette"
          >
            <span>⌘ K</span>
          </button>

          {/* 3-Mode Aesthetic Switcher Pill */}
          <div
            className="blueprint-border relative flex items-center rounded-full border border-hairline bg-surface p-0.5"
            role="group"
            aria-label="Aesthetic mode switcher"
          >
            {(
              [
                { id: 'light', icon: <Sun className="h-3.5 w-3.5" />, label: 'Light mode' },
                { id: 'terminal', icon: <Terminal className="h-3.5 w-3.5" />, label: 'Terminal mode' },
                { id: 'blueprint', icon: <Grid className="h-3.5 w-3.5" />, label: 'Blueprint mode' },
              ] as const
            ).map((mode) => {
              const active = theme === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setTheme(mode.id)}
                  aria-label={mode.label}
                  title={mode.label}
                  className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                    active ? 'text-[#111111]' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="theme-pill-bg"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                  )}
                  {mode.icon}
                </button>
              );
            })}
          </div>

          {/* Live Accent Color Picker Dot */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccentMenuOpen((v) => !v)}
              aria-label="Select accent color"
              title={`Accent: ${accent.name}`}
              className="blueprint-border flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-surface transition-transform hover:scale-105"
            >
              <span
                className="keep-round h-3.5 w-3.5 rounded-full border border-black/15"
                style={{ backgroundColor: accent.hex }}
              />
            </button>

            <AnimatePresence>
              {accentMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  transition={{ duration: 0.14 }}
                  className="blueprint-border absolute right-0 mt-2 w-44 rounded-xl border border-hairline bg-surface p-1.5 shadow-xl"
                >
                  <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-muted">
                    Accent Palette
                  </div>
                  {ACCENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setAccent(opt);
                        setAccentMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left font-mono text-xs transition-colors ${
                        accent.id === opt.id
                          ? 'bg-hairline/60 font-semibold text-ink'
                          : 'text-muted hover:bg-hairline/30 hover:text-ink'
                      }`}
                    >
                      <span
                        className="keep-round h-3 w-3 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: opt.hex }}
                      />
                      <span>{opt.name}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Résumé Pill */}
          <a
            href={CONTACT_DATA.resumeUrl}
            download="Tushar_Agrawal_Resume.pdf"
            className="hidden items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 font-mono text-xs font-medium text-paper transition-colors hover:bg-accent hover:text-[#111111] sm:inline-flex"
          >
            <span>Résumé</span>
            <Download className="h-3 w-3" />
          </a>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="blueprint-border flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-surface text-ink lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-hairline bg-surface lg:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 font-mono text-xs uppercase tracking-wider ${
                      isActive ? 'bg-accent font-semibold text-[#111111]' : 'text-ink'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="text-[10px]">ACTIVE</span>}
                  </button>
                );
              })}
              <div className="mt-2 flex items-center gap-2 border-t border-hairline pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenPalette();
                  }}
                  className="flex-1 rounded-full border border-hairline py-2 font-mono text-xs text-ink"
                >
                  ⌘ K Palette
                </button>
                <a
                  href={CONTACT_DATA.resumeUrl}
                  download="Tushar_Agrawal_Resume.pdf"
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink py-2 font-mono text-xs text-paper"
                >
                  <span>Résumé</span>
                  <Download className="h-3 w-3" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
