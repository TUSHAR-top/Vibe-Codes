import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Download } from 'lucide-react';
import { CONTACT_DATA, HERO_DATA } from '../data/portfolioData';
import { useIstClock } from '../hooks/useIstClock';

interface HeroSectionProps {
  onOpenPalette: () => void;
}

function KpiCounter({
  target,
  suffix,
  label,
}: {
  target: number;
  suffix: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCount(target);
      return;
    }

    const duration = 900;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <div ref={ref} className="blueprint-border rounded-2xl border border-hairline bg-surface p-5">
      <div
        className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl"
        style={{ color: 'var(--accent)' }}
      >
        {count}
        {suffix}
      </div>
      <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
        {label}
      </div>
    </div>
  );
}

export function HeroSection({ onOpenPalette }: HeroSectionProps) {
  const istTime = useIstClock();
  const shouldReduceMotion = useReducedMotion();
  const phrases = HERO_DATA.valuePropPhrases;

  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(phrases[0].length);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = phrases[phraseIndex];

    if (shouldReduceMotion) {
      setCharCount(currentPhrase.length);
      const id = window.setTimeout(() => {
        setPhraseIndex((prev) => (prev + 1) % phrases.length);
      }, 2800);
      return () => window.clearTimeout(id);
    }

    let delay = 45;

    if (!isDeleting && charCount === currentPhrase.length) {
      // Pause on completed phrase before deleting
      delay = 2000;
      const id = window.setTimeout(() => setIsDeleting(true), delay);
      return () => window.clearTimeout(id);
    }

    if (isDeleting && charCount === 0) {
      // Move to next phrase and start typing
      delay = 220;
      const id = window.setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % phrases.length);
      }, delay);
      return () => window.clearTimeout(id);
    }

    delay = isDeleting ? 26 : 46;
    const id = window.setTimeout(() => {
      setCharCount((prev) => prev + (isDeleting ? -1 : 1));
    }, delay);

    return () => window.clearTimeout(id);
  }, [charCount, isDeleting, phraseIndex, phrases, shouldReduceMotion]);

  const displayedText = phrases[phraseIndex].slice(0, charCount);

  return (
    <section id="index" className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        {/* Availability Badge */}
        <div className="blueprint-border inline-flex max-w-full items-center gap-2.5 rounded-full border border-hairline bg-surface px-3.5 py-1.5">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="keep-round absolute inline-flex h-full w-full animate-ping rounded-full bg-status-green opacity-75" />
            <span className="keep-round relative inline-flex h-2 w-2 rounded-full bg-status-green" />
          </span>
          <span className="truncate font-mono text-[11px] tracking-wide text-ink sm:text-xs">
            {HERO_DATA.availabilityBadge}
          </span>
        </div>

        {/* Clean Single-Column Hero Header */}
        <div className="mt-8 max-w-4xl">
          <h1 className="font-display text-[3.25rem] font-extrabold leading-[0.94] tracking-[-0.04em] text-ink sm:text-7xl lg:text-[5.25rem]">
            {HERO_DATA.firstName}
            <br />
            {HERO_DATA.lastName}
            <span
              aria-hidden="true"
              className="keep-round ml-1 inline-block h-[0.17em] w-[0.17em] rounded-full align-baseline"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            <span className="sr-only">.</span>
          </h1>

          <div className="mt-6 space-y-1 font-display text-xl font-semibold tracking-tight sm:text-2xl">
            <p className="min-h-[1.35em] leading-[1.35] text-ink">
              <span>{HERO_DATA.valuePropHighlight} </span>
              <span className="text-accent-text">{displayedText}</span>
              {!shouldReduceMotion && (
                <motion.span
                  aria-hidden="true"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
                  className="ml-0.5 inline-block h-[1em] w-[2.5px] translate-y-[0.12em] align-baseline"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              )}
            </p>
            <p className="leading-[1.35] text-muted">{HERO_DATA.valuePropSecondary}</p>
          </div>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-[17px]">
            AI-ML Full Stack Developer shipping enterprise multi-agent systems, RAG pipelines,
            and full-stack automation under the Office of the CEO &amp; J&amp;CM team at{' '}
            <strong className="font-semibold text-ink">Accenture</strong>. Obsessed with
            deterministic guardrails, clean latency, and shipping production AI that actually
            holds up.
          </p>

          {/* CTA Row */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-paper transition-colors hover:bg-accent hover:text-[#111111]"
            >
              <span>See the work</span>
              <ArrowDownRight className="h-3.5 w-3.5" />
            </a>

            <a
              href="#certs"
              className="blueprint-border inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-ink transition-colors hover:border-ink"
            >
              <span>Certifications</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <a
              href={CONTACT_DATA.resumeUrl}
              download="Tushar_Agrawal_Resume.pdf"
              className="blueprint-border inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-ink transition-colors hover:border-ink"
            >
              <span>Résumé</span>
              <Download className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={onOpenPalette}
              className="blueprint-border inline-flex items-center gap-1 rounded-full border border-hairline bg-surface px-3.5 py-2.5 font-mono text-xs font-medium text-ink transition-colors hover:border-ink"
            >
              ⌘ K
            </button>
          </div>
        </div>

        {/* Horizontal Hairline Divider */}
        <hr className="my-10 border-hairline" />

        {/* 4-Column Live Telemetry Strip */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_DATA.telemetry.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                {item.label}
              </div>
              <div className="font-mono text-xs font-medium text-ink sm:text-sm">
                {item.isClock ? (
                  <span>{istTime} · Gurugram</span>
                ) : (
                  <>
                    {item.value}
                    {item.highlight && (
                      <span className="font-semibold text-accent-text">{item.highlight}</span>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 4 Oversized Sunny Yellow KPI Counters */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_DATA.kpis.map((kpi) => (
            <KpiCounter
              key={kpi.label}
              target={kpi.target}
              suffix={kpi.suffix}
              label={kpi.label}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
