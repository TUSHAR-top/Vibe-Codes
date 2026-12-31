import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Hash,
  Palette,
  Search,
  Sun,
  Terminal,
  Grid,
  X,
} from 'lucide-react';
import {
  ACCENT_OPTIONS,
  AccentOption,
  CONTACT_DATA,
  NAV_LINKS,
  ThemeMode,
} from '../data/portfolioData';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  accent: AccentOption;
  setAccent: (a: AccentOption) => void;
  onCopyEmail: () => void;
  copiedEmail: boolean;
}

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  theme,
  setTheme,
  accent,
  setAccent,
  onCopyEmail,
  copiedEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const actions: PaletteAction[] = useMemo(() => {
    const navActions: PaletteAction[] = NAV_LINKS.map((link) => ({
      id: `nav-${link.id}`,
      group: 'Navigate',
      label: `Jump to ${link.label}`,
      hint: `#${link.id}`,
      icon: <Hash className="h-4 w-4 text-accent-text" />,
      run: () => {
        const el = document.getElementById(link.id);
        el?.scrollIntoView({ behavior: 'smooth' });
        onClose();
      },
    }));

    const themeActions: PaletteAction[] = [
      {
        id: 'theme-light',
        group: 'Appearance',
        label: 'Theme: Warm Archival Paper (Light)',
        hint: theme === 'light' ? 'Active' : 'Switch',
        icon: <Sun className="h-4 w-4" />,
        run: () => {
          setTheme('light');
          onClose();
        },
      },
      {
        id: 'theme-terminal',
        group: 'Appearance',
        label: 'Theme: Hacker Terminal (>_)',
        hint: theme === 'terminal' ? 'Active' : 'Switch',
        icon: <Terminal className="h-4 w-4" />,
        run: () => {
          setTheme('terminal');
          onClose();
        },
      },
      {
        id: 'theme-blueprint',
        group: 'Appearance',
        label: 'Theme: Swiss Blueprint (Brutalist)',
        hint: theme === 'blueprint' ? 'Active' : 'Switch',
        icon: <Grid className="h-4 w-4" />,
        run: () => {
          setTheme('blueprint');
          onClose();
        },
      },
      {
        id: 'cycle-accent',
        group: 'Appearance',
        label: `Cycle Accent Color (Current: ${accent.name})`,
        hint: accent.hex,
        icon: <Palette className="h-4 w-4" />,
        run: () => {
          const idx = ACCENT_OPTIONS.findIndex((o) => o.id === accent.id);
          const next = ACCENT_OPTIONS[(idx + 1) % ACCENT_OPTIONS.length];
          setAccent(next);
        },
      },
    ];

    const quickActions: PaletteAction[] = [
      {
        id: 'copy-email',
        group: 'Actions',
        label: copiedEmail ? 'Email Copied!' : `Copy Email (${CONTACT_DATA.email})`,
        hint: 'Clipboard',
        icon: copiedEmail ? <Check className="h-4 w-4 text-status-green" /> : <Copy className="h-4 w-4" />,
        run: () => {
          onCopyEmail();
        },
      },
      {
        id: 'download-resume',
        group: 'Actions',
        label: 'Download Résumé (PDF)',
        hint: '/resume.pdf',
        icon: <Download className="h-4 w-4" />,
        run: () => {
          const a = document.createElement('a');
          a.href = CONTACT_DATA.resumeUrl;
          a.download = 'Tushar_Agrawal_Resume.pdf';
          a.click();
          onClose();
        },
      },
      {
        id: 'open-github',
        group: 'Links',
        label: 'Open GitHub (TUSHAR-top)',
        hint: 'External ↗',
        icon: <ArrowUpRight className="h-4 w-4" />,
        run: () => {
          window.open(CONTACT_DATA.github, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'open-linkedin',
        group: 'Links',
        label: 'Open LinkedIn Profile',
        hint: 'External ↗',
        icon: <ArrowUpRight className="h-4 w-4" />,
        run: () => {
          if (CONTACT_DATA.linkedin.startsWith('http')) {
            window.open(CONTACT_DATA.linkedin, '_blank', 'noopener,noreferrer');
          } else {
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
          }
          onClose();
        },
      },
    ];

    return [...navActions, ...quickActions, ...themeActions];
  }, [accent, copiedEmail, onClose, onCopyEmail, setAccent, setTheme, theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].run();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filtered, onClose, open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="blueprint-border w-full max-w-xl overflow-hidden rounded-2xl border border-hairline bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-muted" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command, section, or theme..."
                className="w-full bg-transparent font-mono text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-hairline px-2 py-0.5 font-mono text-[11px] text-muted hover:border-ink hover:text-ink"
                aria-label="Close command palette"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-10 text-center font-mono text-xs text-muted">
                  No matching commands for &ldquo;{query}&rdquo;
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.run}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isActive ? 'bg-accent text-[#111111]' : 'text-ink hover:bg-hairline/40'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={isActive ? 'text-[#111111]' : 'text-muted'}>
                          {item.icon}
                        </span>
                        <div>
                          <div className="text-sm font-medium">{item.label}</div>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[11px] uppercase tracking-wider ${
                          isActive ? 'text-[#111111]/80' : 'text-muted'
                        }`}
                      >
                        {item.hint}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-hairline bg-paper/60 px-4 py-2 font-mono text-[11px] text-muted">
              <span>↑↓ navigate · ↵ select · esc close</span>
              <span>tusharagrawal.ai</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
