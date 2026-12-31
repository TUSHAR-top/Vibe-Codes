import { motion } from 'framer-motion';
import { STACK_CATEGORIES, StackTool } from '../data/portfolioData';

function getTrickClasses(trick?: StackTool['trick']): string {
  switch (trick) {
    case 'levitate':
      return 'hover:-translate-y-1.5';
    case 'zip':
      return 'hover:translate-x-1.5';
    case 'docker':
      return 'party-docker';
    case 'sparkle':
      return 'hover:scale-105';
    default:
      return 'hover:-translate-y-0.5';
  }
}

export function StackSection() {
  return (
    <section id="stack" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <div className="flex items-center gap-3">
          <span className="h-0.5 w-6" style={{ backgroundColor: 'var(--accent)' }} />
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
            STACK — BATTLE-TESTED TOOLS, EACH WITH A PARTY TRICK
          </span>
        </div>

        <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
          <span className="text-ink">Boring infra, sharp agents. </span>
          <span className="text-muted">Hover anything — it does what it does.</span>
        </h2>

        <div className="mt-10 border-t border-hairline">
          {STACK_CATEGORIES.map((row) => (
            <div
              key={row.category}
              className="grid gap-4 border-b border-hairline py-6 md:grid-cols-[280px_1fr] md:items-center"
            >
              <div>
                <h3 className="font-display text-lg font-bold text-ink">{row.category}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{row.tagline}</p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {row.tools.map((tool) => (
                  <div key={tool.name} className="group relative">
                    {/* Floating Black Tooltip Bubble */}
                    <div className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#111111] px-2.5 py-1 font-mono text-[10px] font-medium text-white opacity-0 shadow-md transition-all duration-150 group-hover:-top-10 group-hover:opacity-100">
                      {tool.tooltip}
                    </div>

                    <div
                      className={`blueprint-border inline-flex cursor-default items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 py-1.5 transition-all duration-200 group-hover:border-accent group-hover:shadow-[0_0_0_2px_var(--accent-glow)] ${getTrickClasses(
                        tool.trick
                      )}`}
                    >
                      <span className="text-xs font-medium text-ink sm:text-[13px]">
                        {tool.name}
                      </span>
                      <span className="rounded bg-paper px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-muted group-hover:bg-accent group-hover:text-[#111111]">
                        {tool.exp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
