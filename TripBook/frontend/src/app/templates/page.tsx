'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { StudioShell } from '@/components/StudioShell';
import { api } from '@/lib/api';
import type { TemplateDefinition } from '../../../../shared/types';

const STYLE_FILTERS = ['All Styles', 'country', 'style'] as const;
const COUNTRY_CHIPS = ['Japan', 'Paris', 'Italy', 'Dubai', 'Switzerland', 'Thailand', 'Goa', 'Kerala', 'Leh'];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<TemplateDefinition[]>([]);
  const [filter, setFilter] = useState<'All Styles' | 'country' | 'style'>('All Styles');
  const [countrySearch, setCountrySearch] = useState<string | null>(null);

  useEffect(() => {
    api.getTemplates().then(setTemplates).catch(() => {});
  }, []);

  const filtered = templates.filter((t) => {
    if (countrySearch && t.name.toLowerCase() !== countrySearch.toLowerCase()) return false;
    if (filter === 'All Styles') return true;
    return t.category === filter;
  });

  return (
    <StudioShell>
      <div className="flex flex-col gap-gutter-xl">
        <header className="flex flex-wrap items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface">
              Editorial Book Templates
            </h1>
            <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
              Each edition pairs a custom linen spine, front cover typography, and inside spread grid.
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-royal-blue text-white font-label text-label-lg hover:bg-light-primary transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            <span>Start With AI</span>
          </Link>
        </header>

        {/* Categories & Country Filter Pills */}
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {STYLE_FILTERS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setFilter(tab);
                  setCountrySearch(null);
                }}
                className={`px-gutter-md py-1.5 rounded-full font-label text-label-sm capitalize transition-colors ${
                  filter === tab && !countrySearch
                    ? 'bg-royal-blue text-white'
                    : 'bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-900 dark:hover:text-dark-on-surface'
                }`}
              >
                {tab === 'country' ? 'Country Editions' : tab === 'style' ? 'Editorial Styles' : tab}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            <span className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant mr-1">
              Countries:
            </span>
            {COUNTRY_CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCountrySearch(countrySearch === c ? null : c)}
                className={`px-3 py-1 rounded-full font-label text-label-sm border transition-colors ${
                  countrySearch === c
                    ? 'bg-royal-blue text-white border-royal-blue'
                    : 'bg-white/60 dark:bg-white/5 border-slate-200 dark:border-white/15 text-slate-700 dark:text-dark-on-surface'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        {/* Template Card Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {filtered.map((tpl) => (
            <article
              key={tpl.id}
              className="group glass-card rounded-xl overflow-hidden flex flex-col hover:-translate-y-1 transition-transform duration-card-hover"
            >
              <div
                className="relative h-44 p-gutter-lg flex flex-col justify-between overflow-hidden"
                style={{ backgroundColor: tpl.backgroundColor, color: tpl.textColor }}
              >
                <span
                  className="self-start px-3 py-1 rounded-full text-white font-label text-label-sm"
                  style={{ backgroundColor: tpl.accentColor }}
                >
                  {tpl.category === 'country' ? `Country • ${tpl.country || tpl.name}` : 'Editorial Style'}
                </span>
                <div>
                  <h2 className="font-headline text-headline-md">{tpl.name}</h2>
                  <p className="font-mono text-mono-md opacity-75">{tpl.pages.length} base spreads</p>
                </div>
              </div>
              <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                    {tpl.description}
                  </p>
                  <div className="flex items-center gap-gutter-xs pt-1">
                    <span className="w-4 h-4 rounded-full border border-black/15" style={{ background: tpl.backgroundColor }} />
                    <span className="w-4 h-4 rounded-full border border-black/15" style={{ background: tpl.accentColor }} />
                    <span className="w-4 h-4 rounded-full border border-black/15" style={{ background: tpl.secondaryColor }} />
                    <span className="font-mono text-mono-md text-slate-500 dark:text-dark-on-surface-variant ml-1">
                      {tpl.fontFamily}
                    </span>
                  </div>
                </div>
                <Link
                  href={`/create?template=${tpl.id}`}
                  className="w-full py-2.5 rounded-full bg-royal-blue text-white text-center font-label text-label-lg hover:bg-light-primary transition-colors"
                >
                  Use Template
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>
    </StudioShell>
  );
}
