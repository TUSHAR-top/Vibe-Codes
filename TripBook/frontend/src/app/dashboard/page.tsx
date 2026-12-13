'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Eye,
  Globe2,
  HardDrive,
  Images,
  Sparkles,
  Trash2,
  Truck,
  Zap,
} from 'lucide-react';
import { StudioShell } from '@/components/StudioShell';
import { api, assetUrl } from '@/lib/api';
import { useToastStore } from '@/store/useToastStore';
import type { Book, Project } from '../../../../shared/types';

interface OverviewStats {
  photos_uploaded: number;
  books_created: number;
  countries_visited: number;
  storage_used_mb: number;
}

export default function DashboardPage() {
  const pushToast = useToastStore((s) => s.push);
  const [projects, setProjects] = useState<Project[]>([]);
  const [books, setBooks] = useState<Array<Book & { destination?: string; cover_image?: string; page_count?: number }>>([]);
  const [stats, setStats] = useState<OverviewStats>({
    photos_uploaded: 0,
    books_created: 0,
    countries_visited: 0,
    storage_used_mb: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getProjects(), api.getBooks(), api.getAdminOverview()])
      .then(([projData, bookData, overview]) => {
        setProjects(projData);
        setBooks(bookData);
        if (overview.stats) setStats(overview.stats as OverviewStats);
      })
      .catch((err) =>
        pushToast({
          type: 'error',
          title: 'Could not reach backend',
          description: err instanceof Error ? err.message : 'Ensure FastAPI is running on port 8000.',
        })
      )
      .finally(() => setLoading(false));
  }, [pushToast]);

  const handleDeleteProject = async (id: string, name: string) => {
    try {
      await api.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      pushToast({ type: 'success', title: 'Project deleted', description: name });
    } catch (err) {
      pushToast({ type: 'error', title: 'Delete failed', description: String(err) });
    }
  };

  return (
    <StudioShell>
      <div className="flex flex-col gap-gutter-xl">
        {/* Welcome Banner */}
        <section className="relative rounded-xl overflow-hidden border border-white/20 bg-gradient-to-r from-royal-blue/25 via-electric-purple/20 to-aurora-cyan/15 backdrop-blur-2xl p-gutter-lg sm:p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg shadow-[0_24px_60px_rgba(5,8,22,0.2)] dark:shadow-[0_24px_60px_rgba(5,8,22,0.5)]">
          <div className="flex flex-col gap-gutter-sm max-w-xl">
            <div className="inline-flex items-center gap-gutter-xs self-start px-3 py-1 rounded-full bg-white/40 dark:bg-white/10 border border-white/30 dark:border-white/20">
              <span className="w-2 h-2 rounded-full bg-aurora-cyan" />
              <span className="font-label text-label-sm text-slate-900 dark:text-dark-on-surface">
                2026 Travel Archive
              </span>
            </div>
            <h1 className="font-headline text-2xl sm:text-headline-lg text-slate-900 dark:text-dark-on-surface">
              Welcome back, Elena. Ready for your next keepsake?
            </h1>
            <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
              Upload your vacation roll and let our local AI curate, lay out, and write your travel book in minutes.
            </p>
          </div>

          <Link
            href="/create"
            className="shrink-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-gradient-to-r from-royal-blue to-electric-purple text-white shadow-[0_12px_30px_rgba(37,99,235,0.4)] hover:-translate-y-0.5 transition-transform duration-state-change"
          >
            <Sparkles className="h-4 w-4" />
            <span className="font-label text-label-lg">Create New Book</span>
          </Link>
        </section>

        {/* 5 Statistics Glass Cards */}
        <section aria-label="Studio Statistics" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter-md items-stretch">
          <article className="glass-card rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                Books Created
              </span>
              <BookOpen className="h-5 w-5 text-royal-blue dark:text-dark-primary" />
            </div>
            <div className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface tabular-nums">
              {stats.books_created}
            </div>
          </article>

          <article className="glass-card rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                Countries
              </span>
              <Globe2 className="h-5 w-5 text-aurora-cyan" />
            </div>
            <div className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface tabular-nums">
              {stats.countries_visited}
            </div>
          </article>

          <article className="glass-card rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                Photos Uploaded
              </span>
              <Images className="h-5 w-5 text-electric-purple dark:text-dark-secondary" />
            </div>
            <div className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface tabular-nums">
              {stats.photos_uploaded}
            </div>
          </article>

          <article className="glass-card rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                Storage Used
              </span>
              <HardDrive className="h-5 w-5 text-success" />
            </div>
            <div className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface tabular-nums">
              {stats.storage_used_mb} MB
            </div>
          </article>

          <article className="glass-card rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                Local AI
              </span>
              <Zap className="h-5 w-5 text-warning" />
            </div>
            <div className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface tabular-nums">
              Ready
            </div>
          </article>
        </section>

        {/* Recent Books & Floating Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Recent Projects / Books (8 cols) */}
          <section className="lg:col-span-8 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-slate-900 dark:text-dark-on-surface">
                Recent Travel Books
              </h2>
              <Link href="/my-books" className="font-label text-label-lg text-royal-blue dark:text-aurora-cyan hover:underline">
                View All
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                {[1, 2].map((i) => (
                  <div key={i} className="h-64 rounded-xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
                {projects.map((p) => {
                  const matchingBook = books.find((b) => b.project_id === p.id);
                  return (
                    <article
                      key={p.id}
                      className="glass-card rounded-xl overflow-hidden flex flex-col hover:-translate-y-1 transition-transform duration-card-hover"
                    >
                      <div className="relative h-44 overflow-hidden bg-slate-200 dark:bg-dark-surface-container">
                        {p.cover_image ? (
                          <img src={assetUrl(p.cover_image)} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                            No photos uploaded yet
                          </div>
                        )}
                        <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-abyssal-navy/75 backdrop-blur-md border border-white/20 font-label text-label-sm text-aurora-cyan capitalize">
                          {p.status}
                        </span>
                      </div>
                      <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                        <div>
                          <h3 className="font-title text-title-lg text-slate-900 dark:text-dark-on-surface">
                            {p.name}
                          </h3>
                          <p className="font-mono text-mono-md text-slate-500 dark:text-dark-on-surface-variant tabular-nums">
                            {p.destination} • {p.photo_count || 0} photos
                          </p>
                        </div>
                        <div className="flex items-center gap-gutter-sm">
                          {matchingBook ? (
                            <>
                              <Link
                                href={`/studio/${matchingBook.id}`}
                                className="flex-1 py-2 rounded-full bg-royal-blue text-white text-center font-label text-label-lg hover:bg-light-primary transition-colors"
                              >
                                Open Studio
                              </Link>
                              <Link
                                href={`/preview/${matchingBook.id}`}
                                aria-label="Preview Flipbook"
                                className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/20 flex items-center justify-center text-slate-800 dark:text-dark-on-surface hover:bg-slate-200 dark:hover:bg-white/20"
                              >
                                <Eye className="h-4 w-4" />
                              </Link>
                            </>
                          ) : (
                            <Link
                              href={`/create?projectId=${p.id}`}
                              className="flex-1 py-2 rounded-full bg-electric-purple text-white text-center font-label text-label-lg hover:opacity-90 transition-opacity"
                            >
                              Upload Photos
                            </Link>
                          )}
                          <button
                            onClick={() => handleDeleteProject(p.id, p.name)}
                            aria-label={`Delete ${p.name}`}
                            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/20 flex items-center justify-center text-slate-500 hover:text-danger"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Floating Widgets (4 cols) */}
          <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
            <div className="glass-card rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-slate-900 dark:text-dark-on-surface">
                  Active Print Order
                </h3>
                <span className="font-mono text-mono-md text-royal-blue dark:text-aurora-cyan tabular-nums">
                  #MB-8492
                </span>
              </div>
              <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                Kyoto Autumn 2026 • Quality Check
              </p>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div className="w-3/5 h-full rounded-full bg-gradient-to-r from-royal-blue to-aurora-cyan" />
              </div>
              <div className="flex items-center justify-between text-slate-500 dark:text-dark-on-surface-variant">
                <span className="font-label text-label-sm">Ordered</span>
                <span className="font-label text-label-sm text-royal-blue dark:text-aurora-cyan">
                  Quality Check
                </span>
                <span className="font-label text-label-sm">Delivered</span>
              </div>
              <Link
                href="/orders"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-royal-blue dark:text-aurora-cyan hover:underline"
              >
                <Truck className="h-3.5 w-3.5" /> Track All Orders
              </Link>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-electric-purple/20 to-royal-blue/15 backdrop-blur-xl border border-white/20 p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <Sparkles className="h-5 w-5 text-electric-purple dark:text-dark-secondary" />
                <h3 className="font-title text-title-md text-slate-900 dark:text-dark-on-surface">
                  AI Curated Draft
                </h3>
              </div>
              <div className="rounded-md overflow-hidden h-28">
                <img
                  src={assetUrl('/assets/sample_photos/gion-lanterns.jpg')}
                  alt="AI Curated Draft"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                Explore our seeded Kyoto &amp; Tokyo Autumn Escape hardcover spread in the 3D Flipbook viewer.
              </p>
              <Link
                href="/preview/demo-book-kyoto"
                className="w-full py-2 rounded-full bg-white/70 dark:bg-white/15 border border-slate-200 dark:border-white/20 text-center font-label text-label-lg text-slate-900 dark:text-dark-on-surface hover:bg-white dark:hover:bg-white/25 transition-colors"
              >
                Preview AI Draft
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </StudioShell>
  );
}
