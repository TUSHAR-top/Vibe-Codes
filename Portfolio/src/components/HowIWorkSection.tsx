import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/portfolioData';

function StepVisual({ stepId, active }: { stepId: string; active: boolean }) {
  if (stepId === '01') {
    return (
      <div className="blueprint-border rounded-xl border border-hairline bg-paper p-3 font-mono text-[10px]">
        <div className="mb-2 flex items-center justify-between text-muted">
          <span>SPEC.MD</span>
          <span>BOUNDARIES</span>
        </div>
        <div className="space-y-1.5">
          <div className="h-2 w-4/5 rounded bg-hairline" />
          <div className="h-2 w-3/5 rounded bg-accent/70" />
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <div className="h-5 rounded border border-hairline bg-surface" />
            <div className="h-5 rounded border border-hairline bg-surface" />
          </div>
        </div>
      </div>
    );
  }

  if (stepId === '02') {
    return (
      <div className="blueprint-border rounded-xl border border-hairline bg-[#111111] p-3 font-mono text-[10px] text-white">
        <div className="text-accent">&gt; scaffold service</div>
        <div className="mt-1.5 space-y-1 text-white/80">
          <div>☑ plan</div>
          <div>☑ wire APIs</div>
          <div className={active ? 'text-accent' : ''}>☑ tests pass</div>
        </div>
      </div>
    );
  }

  if (stepId === '03') {
    return (
      <div className="blueprint-border rounded-xl border border-hairline bg-paper p-3 font-mono text-[10px]">
        <div className="mb-2 text-muted">PARALLEL THREADS</div>
        <div className="space-y-2">
          {[88, 72, 95].map((pct, i) => (
            <div key={i} className="h-2 w-full overflow-hidden rounded-full bg-hairline">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: active ? `${pct}%` : '45%' }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="h-full rounded-full"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stepId === '04') {
    return (
      <div className="blueprint-border rounded-xl border border-hairline bg-paper p-3 font-mono text-[9.5px] leading-relaxed">
        <div className="text-status-green">+ enforce pre-retrieval RBAC</div>
        <div className="text-red-500">- TODO: retry timeout</div>
        <div className="text-status-green">+ backoff 30s -&gt; 120s</div>
      </div>
    );
  }

  return (
    <div className="blueprint-border flex flex-wrap gap-1.5 rounded-xl border border-hairline bg-paper p-3 font-mono text-[10px]">
      {['build ✓', 'evals ✓', 'deploy ✓'].map((badge) => (
        <span
          key={badge}
          className="rounded-full bg-status-green/15 px-2 py-0.5 font-semibold text-status-green"
        >
          {badge}
        </span>
      ))}
    </div>
  );
}

export function HowIWorkSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);

  useEffect(() => {
    setActiveStep(0);
    const timers: number[] = [];
    for (let i = 1; i < WORKFLOW_STEPS.length; i++) {
      timers.push(
        window.setTimeout(() => {
          setActiveStep(i);
        }, i * 550)
      );
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [replayNonce]);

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
            HOW I WORK — AI-NATIVE, HUMAN-OWNED
          </span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
            <span className="block text-ink">Agents do the typing.</span>
            <span className="block text-muted">I own the architecture.</span>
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
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isReached = idx <= activeStep;
              const isCurrent = idx === activeStep;

              return (
                <div
                  key={`${step.id}-${replayNonce}`}
                  onClick={() => setActiveStep(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setActiveStep(idx);
                  }}
                  className={`blueprint-border relative flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition-all ${
                    isCurrent
                      ? 'border-accent bg-surface shadow-md'
                      : isReached
                      ? 'border-hairline bg-surface'
                      : 'border-hairline bg-surface/60 opacity-75'
                  }`}
                >
                  <div>
                    <div className="mb-4 flex items-center gap-3">
                      <span
                        className={`keep-round relative flex h-10 w-10 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${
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
                      <h3 className="font-display text-lg font-bold text-ink">{step.title}</h3>
                    </div>

                    <StepVisual stepId={step.id} active={isReached} />
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-muted">{step.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
