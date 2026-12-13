'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  FileDown,
  Loader2,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { api, API_BASE_URL, assetUrl } from '@/lib/api';
import { useToastStore } from '@/store/useToastStore';
import type { Book, BookPage } from '@shared/types';

function PageRenderer({ page, scale }: { page: BookPage; scale: number }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 select-none"
      style={{
        width: 800 * scale,
        height: 600 * scale,
        backgroundColor: page.background || '#FFFFFF',
      }}
    >
      <div
        className="origin-top-left relative"
        style={{ width: 800, height: 600, transform: `scale(${scale})` }}
      >
        {page.decorations?.map((dec, idx) => {
          if (dec.type === 'frame') {
            return (
              <div
                key={idx}
                className="absolute pointer-events-none"
                style={{
                  left: dec.x,
                  top: dec.y,
                  width: dec.width,
                  height: dec.height,
                  border: `1.5px solid ${dec.color}`,
                }}
              />
            );
          }
          if (dec.type === 'map_placeholder') {
            return (
              <div
                key={idx}
                className="absolute rounded-xl flex flex-col items-center justify-center text-center p-4"
                style={{
                  left: dec.x,
                  top: dec.y,
                  width: dec.width,
                  height: dec.height,
                  backgroundColor: '#EFF6FF',
                  border: `1.5px solid ${dec.color}`,
                  color: dec.color,
                }}
              >
                <span className="font-bold text-sm">Map: {dec.label || 'Destination'}</span>
                <span className="text-xs opacity-75 mt-1">Interactive Map Layer Ready</span>
              </div>
            );
          }
          return (
            <div
              key={idx}
              className="absolute"
              style={{
                left: dec.x,
                top: dec.y,
                width: dec.width,
                height: Math.max(dec.height, 2),
                backgroundColor: dec.color,
              }}
            />
          );
        })}

        {page.photoSlots.map((slot) => (
          <div
            key={slot.id}
            className="absolute overflow-hidden bg-slate-200"
            style={{
              left: slot.x,
              top: slot.y,
              width: slot.width,
              height: slot.height,
              transform: `rotate(${slot.rotation || 0}deg)`,
            }}
          >
            {slot.photoUrl && (
              <img
                src={assetUrl(slot.photoUrl)}
                alt={slot.caption || 'Travel photo'}
                className="h-full w-full object-cover"
                style={{
                  objectPosition: `${(slot.cropX ?? 0.5) * 100}% ${(slot.cropY ?? 0.5) * 100}%`,
                  transform: `scale(${slot.scale ?? 1})`,
                }}
              />
            )}
          </div>
        ))}

        {page.textAreas.map((ta) => (
          <div
            key={ta.id}
            className="absolute whitespace-pre-wrap leading-snug"
            style={{
              left: ta.x,
              top: ta.y,
              width: ta.width,
              height: ta.height,
              fontSize: ta.fontSize,
              fontWeight: ta.fontWeight === 'bold' ? 700 : 400,
              color: ta.color,
              textAlign: ta.align || 'left',
            }}
          >
            {ta.text}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PreviewBookPage() {
  const params = useParams<{ bookId: string }>();
  const bookId = params.bookId;
  const pushToast = useToastStore((s) => s.push);
  const containerRef = useRef<HTMLDivElement>(null);

  const [book, setBook] = useState<Book | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [scale, setScale] = useState(0.85);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!bookId) return;
    api
      .getBook(bookId)
      .then(setBook)
      .catch((err) => pushToast({ type: 'error', title: 'Failed to load book', description: String(err) }));
  }, [bookId, pushToast]);

  const go = (nextIdx: number) => {
    if (!book) return;
    const clamped = Math.max(0, Math.min(book.pages.length - 1, nextIdx));
    setDirection(clamped >= pageIdx ? 1 : -1);
    setPageIdx(clamped);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleGeneratePdf = async () => {
    if (!book) return;
    setExporting(true);
    try {
      const res = await api.generatePdf(book.id, 300);
      setBook({ ...book, pdf_path: res.pdf_url });
      pushToast({ type: 'success', title: 'Print-ready 300 DPI PDF generated!' });
    } catch (err) {
      pushToast({ type: 'error', title: 'PDF generation failed', description: String(err) });
    } finally {
      setExporting(false);
    }
  };

  if (!book) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  const currentPage = book.pages[pageIdx];

  return (
    <div ref={containerRef} className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 bg-[#F8FAFC] dark:bg-[#0F172A]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{book.title}</h1>
          <p className="text-xs text-slate-500">
            Page {pageIdx + 1} of {book.pages.length} • {book.page_size}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setScale((s) => Math.max(0.45, s - 0.1))} className="rounded-xl border border-slate-200 dark:border-slate-700 p-2">
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold w-12 text-center">{Math.round(scale * 100)}%</span>
          <button onClick={() => setScale((s) => Math.min(1.4, s + 0.1))} className="rounded-xl border border-slate-200 dark:border-slate-700 p-2">
            <ZoomIn className="h-4 w-4" />
          </button>
          <button onClick={toggleFullscreen} className="rounded-xl border border-slate-200 dark:border-slate-700 p-2">
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <Link
            href={`/studio/${book.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold"
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit in Studio
          </Link>
          <button
            onClick={handleGeneratePdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
          >
            {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
            Generate 300-DPI PDF
          </button>
          {book.pdf_path && (
            <a
              href={`${API_BASE_URL}/books/${book.id}/download`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" /> Download PDF
            </a>
          )}
        </div>
      </div>

      {/* Flipbook Stage */}
      <div className="relative flex items-center justify-center py-4 min-h-[540px] perspective-[1400px]">
        <button
          onClick={() => go(pageIdx - 1)}
          disabled={pageIdx === 0}
          className="absolute left-2 z-10 rounded-full bg-white/90 dark:bg-slate-900/90 p-3 shadow-lg disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <AnimatePresence mode="wait" custom={direction}>
          {currentPage && (
            <motion.div
              key={currentPage.id}
              custom={direction}
              initial={{ opacity: 0, rotateY: direction > 0 ? 18 : -18, scale: 0.97 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: direction > 0 ? -18 : 18, scale: 0.97 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
            >
              <PageRenderer page={currentPage} scale={scale} />
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => go(pageIdx + 1)}
          disabled={pageIdx === book.pages.length - 1}
          className="absolute right-2 z-10 rounded-full bg-white/90 dark:bg-slate-900/90 p-3 shadow-lg disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Page Thumbnails Strip */}
      <div className="flex items-center justify-center gap-2.5 overflow-x-auto pb-2">
        {book.pages.map((pg, idx) => (
          <button
            key={pg.id}
            onClick={() => go(idx)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
              idx === pageIdx
                ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB]'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
            }`}
          >
            {pg.pageNumber}. {pg.title}
          </button>
        ))}
      </div>
    </div>
  );
}
