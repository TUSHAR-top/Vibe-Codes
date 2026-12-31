import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Plus } from 'lucide-react';
import { CAREER_COMMITS, CONTACT_DATA } from '../data/portfolioData';

export function CareerSection() {
  const [expandedHashes, setExpandedHashes] = useState<string[]>(['1d41347']);

  const toggleCommit = (hash: string) => {
    setExpandedHashes((prev) =>
      prev.includes(hash) ? prev.filter((h) => h !== hash) : [...prev, hash]
    );
  };

  return (
    <section id="career" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <div className="flex items-center gap-3">
          <span className="h-0.5 w-6" style={{ backgroundColor: 'var(--accent)' }} />
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
            CAREER — SINCE THE FIRST COMMIT
          </span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
            <span className="text-ink">Shipping enterprise AI. </span>
            <span className="text-muted">Obsessed since commit zero.</span>
          </h2>

          <a
            href={CONTACT_DATA.resumeUrl}
            download="Tushar_Agrawal_Resume.pdf"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-accent-text hover:underline"
          >
            <span>Full résumé</span>
            <Download className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Terminal Git Log Container */}
        <div className="blueprint-border mt-8 overflow-hidden rounded-2xl border border-hairline bg-surface">
          <div className="flex items-center justify-between border-b border-hairline bg-paper/70 px-4 py-3 font-mono text-xs">
            <div>
              <span style={{ color: 'var(--accent)' }} className="font-bold">
                $
              </span>{' '}
              <span className="text-ink">git log --reverse --graph tushar</span>
            </div>
            <span className="hidden text-[11px] text-muted sm:inline">
              branches: main · side-quests · milestones
            </span>
          </div>

          <div className="relative p-4 sm:p-6">
            {/* Animated Vertical Trunk Line */}
            <motion.div
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              style={{ originY: 0 }}
              className="absolute bottom-8 left-[29px] top-8 w-0.5 bg-hairline sm:left-[37px]"
            />

            <div className="space-y-6">
              {CAREER_COMMITS.map((commit) => {
                const isBranch = commit.branch !== 'main';
                const isExpanded = expandedHashes.includes(commit.hash);

                return (
                  <div
                    key={commit.hash}
                    className={`relative flex gap-4 sm:gap-5 ${isBranch ? 'pl-5 sm:pl-6' : ''}`}
                  >
                    {/* Branch connector SVG curve for side-quests & milestones */}
                    {isBranch && (
                      <svg
                        className="pointer-events-none absolute -left-0 top-1.5 h-8 w-8"
                        viewBox="0 0 32 32"
                        aria-hidden="true"
                      >
                        <path
                          d="M 13 0 C 13 14, 28 14, 28 16"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="2"
                        />
                      </svg>
                    )}

                    {/* Commit Node Dot */}
                    <div className="relative z-10 mt-1 flex h-6 w-6 shrink-0 items-center justify-center">
                      <span
                        className={`keep-round h-3 w-3 rounded-full border-2 ${
                          isBranch
                            ? 'border-ink bg-accent'
                            : 'border-accent bg-surface'
                        }`}
                      />
                    </div>

                    {/* Commit Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs">
                        <span className="font-semibold text-accent-text">{commit.hash}</span>
                        <span className="text-muted">· {commit.date}</span>
                        {commit.tag && (
                          <span className="blueprint-border rounded-full border border-hairline bg-paper px-2 py-0.5 text-[10px] font-medium text-ink">
                            {commit.tag}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center justify-between gap-3">
                        <h3 className="font-mono text-sm font-semibold text-ink sm:text-[15px]">
                          {commit.title}
                        </h3>
                        {commit.expandable && (
                          <button
                            type="button"
                            onClick={() => toggleCommit(commit.hash)}
                            aria-expanded={isExpanded}
                            aria-label={`Toggle details for ${commit.title}`}
                            className={`keep-round flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-transform ${
                              isExpanded
                                ? 'rotate-45 border-transparent bg-accent text-[#111111]'
                                : 'border-hairline bg-paper text-ink hover:border-ink'
                            }`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <p className="mt-1 text-sm leading-relaxed text-muted">{commit.summary}</p>

                      <AnimatePresence initial={false}>
                        {commit.expandable && isExpanded && commit.bullets && (
                          <motion.ul
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="mt-3 space-y-1.5 overflow-hidden border-l-2 border-accent pl-3.5"
                          >
                            {commit.bullets.map((b, i) => (
                              <li key={i} className="text-xs leading-relaxed text-ink sm:text-sm">
                                {b}
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
