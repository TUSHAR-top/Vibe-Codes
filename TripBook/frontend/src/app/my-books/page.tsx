'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Plus, Truck } from 'lucide-react';
import { StudioShell } from '@/components/StudioShell';
import { api, API_BASE_URL, assetUrl } from '@/lib/api';
import { useToastStore } from '@/store/useToastStore';
import type { Book } from '../../../../shared/types';

export default function MyBooksPage() {
  const pushToast = useToastStore((s) => s.push);
  const [books, setBooks] = useState<Array<Book & { destination?: string; cover_image?: string; page_count?: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getBooks()
      .then(setBooks)
      .catch((err) => pushToast({ type: 'error', title: 'Failed to load books', description: String(err) }))
      .finally(() => setLoading(false));
  }, [pushToast]);

  const handleOrderPrint = async (bookId: string, title: string) => {
    try {
      await api.createOrder(bookId, 'Italian Linen Hardcover', 1);
      pushToast({ type: 'success', title: 'Print order queued', description: title });
    } catch (err) {
      pushToast({ type: 'error', title: 'Order failed', description: String(err) });
    }
  };

  return (
    <StudioShell>
      <div className="flex flex-col gap-gutter-xl">
        <header className="flex flex-wrap items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface">
              My Travel Library
            </h1>
            <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
              {books.length} hardcover keepsake{books.length === 1 ? '' : 's'} archived locally.
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-royal-blue text-white font-label text-label-lg hover:bg-light-primary transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Book</span>
          </Link>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {books.map((b) => (
              <article
                key={b.id}
                className="glass-card rounded-xl overflow-hidden flex flex-col hover:-translate-y-1 transition-transform duration-card-hover"
              >
                <div className="relative h-56 overflow-hidden bg-slate-200 dark:bg-dark-surface-container">
                  <img
                    src={assetUrl(b.cover_image || '/assets/sample_photos/kyoto-bamboo.jpg')}
                    alt={b.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-abyssal-navy/85 border border-white/20 font-label text-label-sm text-aurora-cyan capitalize">
                    {b.pdf_path ? 'PDF Ready' : 'Draft Ready'}
                  </span>
                </div>
                <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                  <div>
                    <span className="font-mono text-mono-md text-slate-500 dark:text-dark-on-surface-variant">
                      {b.destination || b.template_id} • {b.page_count || b.pages?.length || 7} Pages • {b.page_size}
                    </span>
                    <h2 className="font-headline text-title-lg text-slate-900 dark:text-dark-on-surface mt-1">
                      {b.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <Link
                      href={`/preview/${b.id}`}
                      className="flex-1 py-2 rounded-full bg-royal-blue text-white text-center font-label text-label-sm hover:bg-light-primary"
                    >
                      Open
                    </Link>
                    <Link
                      href={`/studio/${b.id}`}
                      className="px-3.5 py-2 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 font-label text-label-sm text-slate-800 dark:text-dark-on-surface hover:bg-slate-200 dark:hover:bg-white/20"
                    >
                      Edit
                    </Link>
                    {b.pdf_path ? (
                      <a
                        href={`${API_BASE_URL}/books/${b.id}/download`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Download PDF"
                        className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-800 dark:text-dark-on-surface hover:bg-slate-200 dark:hover:bg-white/20"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleOrderPrint(b.id, b.title)}
                      aria-label="Order print"
                      className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-800 dark:text-dark-on-surface hover:bg-slate-200 dark:hover:bg-white/20"
                    >
                      <Truck className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </StudioShell>
  );
}
