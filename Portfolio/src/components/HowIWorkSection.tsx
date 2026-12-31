import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/portfolioData';

function StepVisual({
  stepId,
  active,
  focusNonce,
}: {
  stepId: string;
  active: boolean;
  focusNonce: number;
}) {
  if (stepId === '01') {
    return (
      <div className="blueprint-border rounded-xl border border-hairline bg-paper p-3 font-mono text-[10px]">
        <div className="mb-2 flex items-center justify-between text-muted">
          <span>UI + PROMPT LAB</span>
        </div>
        <div className="grid grid-cols-[1.1fr_0.9fr] items-center gap-2">
          <div className="space-y-1.5 rounded-lg border border-hairline bg-surface p-2">
            <div className="text-[8.5px] text-muted">Figma / Stitch</div>
            <div className="h-1.5 w-full rounded bg-hairline" />
            <div className="h-1.5 w-3/4 rounded bg-hairline" />
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg border border-hairline bg-surface p-2 text-center">
            <motion.span
              key={`s1-${focusNonce}-${active}`}
              animate={active ? { scale: [0.92, 1.08, 1] } : {}}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              className="rounded-full bg-accent px-2 py-0.5 text-[9px] font-bold text-[#111111]"
            >
              JSON ✓
            </motion.span>
            <span className="mt-1 text-[8px] text-muted">AI Studio</span>
          </div>
        </div>
      </div>
    );
  }

  if (stepId === '02') {
    const lines = [
      '☑ plan architecture',
      '☑ wire APIs + Copilot',
      '☑ local tests pass',
    ];
    return (
      <div className="blueprint-border rounded-xl border border-hairline bg-[#0D0D0D] p-3 font-mono text-[9.5px] text-white">
        <div style={{ color: 'var(--accent)' }}>&gt; scaffold full-stack</div>
        <div className="mt-1.5 space-y-1">
          {lines.map((line, i) => (
            <motion.div
              key={`${line}-${focusNonce}-${active}`}
              initial={{ opacity: active ? 0 : 0.65, x: active ? -6 : 0 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: active ? i * 0.28 : 0 }}
              style={
                i === lines.length - 1 && active
                  ? { color: 'var(--accent)' }
                  : { color: 'rgba(255,255,255,0.85)' }
              }
            >
              {line}
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (stepId === '03') {
    const threads = [
      { label: 'claude-code', pct: 92 },
      { label: 'codex-cli', pct: 84 },
      { label: 'edge-tests', pct: 96 },
    ];
    return (
      <div className="blueprint-border rounded-xl border border-hairline bg-paper p-3 font-mono text-[9px]">
        <div className="mb-2 text-muted">PARALLEL THREADS</div>
        <div className="space-y-2">
          {threads.map((t, i) => (
            <div key={t.label} className="flex items-center gap-2">
              <span className="w-[62px] shrink-0 truncate text-muted">{t.label}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-hairline">
                <motion.div
                  key={`${t.label}-${focusNonce}-${active}`}
                  initial={{ width: 0 }}
                  animate={{ width: active ? `${t.pct}%` : '45%' }}
                  transition={{ duration: 0.95, delay: i * 0.2, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stepId === '04') {
    return (
      <div className="blueprint-border rounded-xl border border-hairline bg-paper p-3 font-mono text-[9px] leading-relaxed">
        <div className="text-status-green">+ enforce pre-retrieval RBAC</div>
        <div className="text-red-500">- TODO: retry timeout</div>
        <div className="text-status-green">+ backoff 30s → 120s</div>
      </div>
    );
  }

  return (
    <div className="blueprint-border rounded-xl border border-hairline bg-paper p-3 font-mono text-[9.5px]">
      <div className="flex flex-wrap gap-1.5">
        {['build ✓', 'evals ✓', 'ship ✓'].map((badge, i) => (
          <motion.span
            key={`${badge}-${focusNonce}-${active}`}
            initial={{ opacity: active ? 0.4 : 1, scale: active ? 0.9 : 1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: active ? i * 0.22 : 0 }}
            className="rounded-full bg-status-green/15 px-2 py-0.5 font-semibold text-status-green"
          >
            {badge}
          </motion.span>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-1.5 text-[9px] text-ink">
        <span
          className="keep-round h-1.5 w-1.5 shrink-0 animate-pulse rounded-full"
          style={{ backgroundColor: 'var(--accent)' }}
        />
        <span className="truncate">p95 &lt; 120ms · prod live</span>
      </div>
    </div>
  );
}

export function HowIWorkSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const [focusNonce, setFocusNonce] = useState(0);

  useEffect(() => {
    setActiveStep(0);
    const timers: number[] = [];
    for (let i = 1; i < WORKFLOW_STEPS.length; i++) {
      timers.push(
        window.setTimeout(() => {
          setActiveStep(i);
        }, i * 1250)
      );
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [replayNonce]);

  const handleSelectStep = (idx: number) => {
    setActiveStep(idx);
    setFocusNonce((n) => n + 1);
  };

  return (
    <section id="how-i-work" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <div className="flex items-center gap-3">
          <span className="h-0.5 w-6" style={{ backgroundColor: 'var(--accent)' }} />
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
            HOW I WORK — AI-NATIVE, HUMAN-OWNED · FDE LOOP
          </span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
            <span className="block text-ink">Agents do the typing.</span>
            <span className="block text-muted">
              I own the architecture
              <span style={{ color: 'var(--accent)' }}>.</span>
            </span>
          </h2>

          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="blueprint-border inline-flex items-center gap-1.5 self-start rounded-full border border-hairline bg-surface px-3.5 py-1.5 font-mono text-xs font-medium text-accent-text transition-colors hover:border-ink sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>
        </div>

        {/* 5-Step Connected Stepper */}
        <div className="relative mt-10">
          {/* Connecting Track on Desktop */}
          <div className="absolute left-6 right-6 top-5 hidden h-0.5 bg-hairline lg:block">
            <motion.div
              className="h-full"
              style={{ backgroundColor: 'var(--accent)' }}
              animate={{
                width: `${(activeStep / (WORKFLOW_STEPS.length - 1)) * 100}%`,
              }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isReached = idx <= activeStep;
              const isCurrent = idx === activeStep;

              return (
                <div
                  key={`${step.id}-${replayNonce}`}
                  onClick={() => handleSelectStep(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleSelectStep(idx);
                  }}
                  className={`blueprint-border relative flex h-full cursor-pointer flex-col justify-between rounded-2xl border p-4 transition-all duration-300 ${
                    isCurrent
                      ? 'border-accent bg-surface shadow-[0_0_0_2px_var(--accent-glow)]'
                      : isReached
                      ? 'border-hairline bg-surface'
                      : 'border-hairline bg-surface/60 opacity-75'
                  }`}
                >
                  <div>
                    <div className="mb-4 flex items-center gap-3">
                      <span
                        className={`keep-round relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${
                          isReached
                            ? 'bg-accent text-[#111111]'
                            : 'border border-hairline bg-paper text-muted'
                        }`}
                      >
                        {isCurrent && (
                          <span
                            className="keep-round absolute inset-0 animate-ping rounded-full opacity-40"
                            style={{ backgroundColor: 'var(--accent)' }}
                          />
                        )}
                        {step.id}
                      </span>
                      <h3 className="font-display text-base font-bold leading-snug text-ink">
                        {step.title}
                      </h3>
                    </div>

                    <StepVisual stepId={step.id} active={isReached} focusNonce={focusNonce} />

                    <p className="mt-4 text-xs leading-relaxed text-muted">{step.copy}</p>
                  </div>

                  {/* Compact Monospace Tool Pills */}
                  <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
                    {step.tools.map((tool) => (
                      <span
                        key={tool}
                        className="blueprint-border rounded-full border border-hairline bg-paper px-2 py-0.5 font-mono text-[10px] text-ink transition-colors hover:border-accent"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
