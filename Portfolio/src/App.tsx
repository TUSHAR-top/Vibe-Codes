import { useCallback, useEffect, useState } from 'react';
import {
  ACCENT_OPTIONS,
  AccentOption,
  CONTACT_DATA,
  NAV_LINKS,
  ThemeMode,
} from './data/portfolioData';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { CommandPalette } from './components/CommandPalette';
import { HeroSection } from './components/HeroSection';
import { WorkSection } from './components/WorkSection';
import { CareerSection } from './components/CareerSection';
import { HowIWorkSection } from './components/HowIWorkSection';
import { StackSection } from './components/StackSection';
import { CertsAndContactSection } from './components/CertsAndContactSection';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [accent, setAccent] = useState<AccentOption>(ACCENT_OPTIONS[0]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('index');
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Sync theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Sync live CSS custom properties for accent palette
  useEffect(() => {
    const root = document.documentElement.style;
    const activeHex = theme === 'terminal' ? accent.terminalHex : accent.hex;
    const activeTextHex = theme === 'terminal' ? accent.terminalHex : accent.textHex;

    root.setProperty('--accent', activeHex);
    root.setProperty('--accent-text', activeTextHex);
    root.setProperty('--accent-ink', accent.inkHex);
    root.setProperty('--accent-glow', `${activeHex}33`);
  }, [accent, theme]);

  // Global Cmd+K / Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Active section scroll spy
  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_DATA.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  }, []);

  return (
    <div className="min-h-screen">
      <CustomCursor />

      <Navbar
        activeSection={activeSection}
        theme={theme}
        setTheme={setTheme}
        accent={accent}
        setAccent={setAccent}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main>
        <HeroSection onOpenPalette={() => setPaletteOpen(true)} />
        <WorkSection />
        <CareerSection />
        <HowIWorkSection />
        <StackSection />
        <CertsAndContactSection onCopyEmail={handleCopyEmail} copiedEmail={copiedEmail} />
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        theme={theme}
        setTheme={setTheme}
        accent={accent}
        setAccent={setAccent}
        onCopyEmail={handleCopyEmail}
        copiedEmail={copiedEmail}
      />
    </div>
  );
}

export default App;
