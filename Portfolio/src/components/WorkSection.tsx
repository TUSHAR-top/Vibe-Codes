import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { ArrowUpRight, Plus } from 'lucide-react';
import {
  CONTACT_DATA,
  PROJECT_CATEGORIES,
  PROJECTS,
  ProjectCategory,
} from '../data/portfolioData';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { ClientBriefArchitectureDiagram } from './ClientBriefArchitectureDiagram';
import { JcmArchitectureDiagram } from './JcmArchitectureDiagram';
import { MarginPulseArchitectureDiagram } from './MarginPulseArchitectureDiagram';
import { Nav3dArchitectureDiagram } from './Nav3dArchitectureDiagram';
import { OceoBriefArchitectureDiagram } from './OceoBriefArchitectureDiagram';
import { TechnoSpecArchitectureDiagram } from './TechnoSpecArchitectureDiagram';

export function WorkSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (inView) {
      setOpenIds((prev) => (prev.length === 0 ? ['01'] : prev));
    }
  }, [inView]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.categories.includes(selectedCategory));
  }, [selectedCategory]);

  const toggleProject = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <section ref={sectionRef} id="work" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        {/* Eyebrow */}
        <div className="flex items-center gap-3">
          <span className="h-0.5 w-6" style={{ backgroundColor: 'var(--accent)' }} />
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
            SELECTED WORK — 2024 → NOW
          </span>
        </div>

        {/* Heading + Category Filter Pills */}
        <div className="mt-4 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Things I&apos;ve shipped to production.
          </h2>

          <div className="flex flex-wrap gap-2">
            {PROJECT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`blueprint-border rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? 'border-ink bg-accent font-semibold text-[#111111]'
                      : 'border-hairline bg-surface text-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Numbered Accordion */}
        <div className="mt-10 border-t border-hairline">
          {filteredProjects.map((project) => {
            const isOpen = openIds.includes(project.id);
            const showPreview = !isOpen && hoveredId === project.id;

            return (
              <div
                key={project.id}
                className="relative border-b border-hairline transition-colors"
                onMouseEnter={() => setHoveredId(project.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <button
                  type="button"
                  onClick={() => toggleProject(project.id)}
                  data-cursor-label={isOpen ? 'Collapse' : 'Expand'}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-6 text-left transition-colors hover:bg-surface/60"
                >
                  <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-5 gap-y-1">
                    <span className="font-mono text-xs font-medium text-accent-text">
                      {project.id}
                    </span>
                    <span className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                      {project.title}
                    </span>
                    <span className="font-mono text-xs text-muted">{project.domain}</span>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="hidden font-mono text-xs text-muted sm:inline">
                      {project.year}
                    </span>
                    <span
                      className={`keep-round flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-200 ${
                        isOpen
                          ? 'rotate-45 border-transparent bg-accent text-[#111111]'
                          : 'border-hairline bg-surface text-ink'
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                {/* Hover Micro-Preview Card for Collapsed Rows */}
                <AnimatePresence>
                  {showPreview && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="blueprint-border pointer-events-none absolute right-14 top-1/2 z-20 hidden w-64 -translate-y-1/2 rounded-xl border border-hairline bg-surface p-3 shadow-lg lg:block"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-muted">
                        <span>{project.previewTag}</span>
                        <span
                          className="keep-round h-2 w-2 rounded-full"
                          style={{ backgroundColor: 'var(--accent)' }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-end gap-1">
                        {[35, 65, 48, 82, 58, 92, 68].map((h, i) => (
                          <span
                            key={i}
                            className="w-2 rounded-sm"
                            style={{
                              height: `${Math.round(h * 0.24)}px`,
                              backgroundColor: i % 2 === 0 ? 'var(--accent)' : 'var(--border-hairline)',
                            }}
                          />
                        ))}
                        <span className="ml-auto font-mono text-[10px] font-semibold text-ink">
                          {project.previewMetric}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Expanded Project Body */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="pb-8 pl-0 sm:pl-9">
                        <p className="max-w-3xl text-base leading-relaxed text-ink">
                          {project.summary}
                        </p>

                        <ul className="mt-4 space-y-2">
                          {project.bullets.map((bullet, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                            >
                              <span
                                className="mt-0.5 font-mono font-bold"
                                style={{ color: 'var(--accent-text)' }}
                              >
                                →
                              </span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>

                        {project.diagramType === 'jcm-orchestrator' ? (
                          <JcmArchitectureDiagram />
                        ) : project.diagramType === 'client-brief-drafter-oceo' ? (
                          <OceoBriefArchitectureDiagram />
                        ) : project.diagramType === 'clientbrief-ai' ? (
                          <ClientBriefArchitectureDiagram />
                        ) : project.diagramType === 'technospec-ai' ? (
                          <TechnoSpecArchitectureDiagram />
                        ) : project.diagramType === 'marginpulse-ai' ? (
                          <MarginPulseArchitectureDiagram />
                        ) : project.diagramType === 'nav-3d-agent' ? (
                          <Nav3dArchitectureDiagram />
                        ) : (
                          project.diagram && (
                            <ArchitectureDiagram
                              nodes={project.diagram.nodes}
                              edges={project.diagram.edges}
                            />
                          )
                        )}

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex flex-wrap gap-1.5">
                            {project.stack.map((tech) => (
                              <span
                                key={tech}
                                className="blueprint-border rounded-full border border-hairline bg-surface px-2.5 py-1 font-mono text-[11px] text-ink"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>

                          {project.links && (
                            <div className="flex flex-wrap items-center gap-3">
                              {project.links.demo && (
                                <a
                                  href={project.links.demo}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-cursor-label="View ↗"
                                  className="inline-flex items-center gap-1 rounded-full bg-accent px-3.5 py-1.5 font-mono text-xs font-semibold text-[#111111] transition-transform hover:scale-[1.02]"
                                >
                                  <span>Live Demo</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                              )}
                              {project.links.github && (
                                <a
                                  href={project.links.github}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-cursor-label="View ↗"
                                  className="blueprint-border inline-flex items-center gap-1 rounded-full border border-hairline bg-surface px-3.5 py-1.5 font-mono text-xs font-medium text-ink transition-colors hover:border-ink"
                                >
                                  <span>GitHub</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <a
            href={CONTACT_DATA.github}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor-label="View ↗"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-accent-text hover:underline"
          >
            <span>All repos on GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </motion.div>
    </section>
  );
}
