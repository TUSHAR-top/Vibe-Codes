'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Download,
  Eye,
  FileDown,
  Grid,
  Layers,
  Loader2,
  Redo2,
  RotateCw,
  Save,
  Sparkles,
  Trash2,
  Undo2,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { api, API_BASE_URL, assetUrl } from '@/lib/api';
import { useBookEditorStore } from '@/store/useBookEditorStore';
import { useToastStore } from '@/store/useToastStore';
import type { PhotoMetadata, TravelStory } from '@shared/types';

const KonvaBookCanvas = dynamic(
  () => import('@/components/KonvaBookCanvas').then((m) => m.KonvaBookCanvas),
  { ssr: false, loading: () => <div className="h-[600px] w-[800px] rounded-2xl bg-slate-200 animate-pulse" /> }
);

export default function StudioPage() {
  const params = useParams<{ bookId: string }>();
  const bookId = params.bookId;
  const pushToast = useToastStore((s) => s.push);

  const {
    book,
    currentPageIndex,
    selectedElementId,
    selectedElementKind,
    snapToGrid,
    zoom,
    history,
    future,
    setBook,
    setCurrentPage,
    toggleSnap,
    setZoom,
    updatePhotoSlot,
    updateTextArea,
    deleteSelected,
    moveLayerOrder,
    updateStory,
    undo,
    redo,
  } = useBookEditorStore();

  const [photos, setPhotos] = useState<PhotoMetadata[]>([]);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [generatingStory, setGeneratingStory] = useState(false);

  useEffect(() => {
    if (!bookId) return;
    api
      .getBook(bookId)
      .then((b) => {
        setBook(b);
        return api.getProjectPhotos(b.project_id);
      })
      .then(setPhotos)
      .catch((err) => {
        pushToast({ type: 'error', title: 'Failed to load book', description: String(err) });
      });
  }, [bookId, setBook, pushToast]);

  // Keyboard shortcuts: Ctrl+Z, Ctrl+Y, Delete
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, deleteSelected]);

  if (!book) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  const currentPage = book.pages[currentPageIndex];
  const selectedSlot =
    selectedElementKind === 'photo'
      ? currentPage?.photoSlots.find((s) => s.id === selectedElementId)
      : undefined;
  const selectedText =
    selectedElementKind === 'text'
      ? currentPage?.textAreas.find((t) => t.id === selectedElementId)
      : undefined;

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateBook(book.id, {
        title: book.title,
        pages: book.pages,
        story: book.story ?? undefined,
      });
      setBook(updated);
      pushToast({ type: 'success', title: 'Book saved' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Save failed', description: String(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateLayout = async () => {
    try {
      const regenerated = await api.generateLayout(book.project_id, book.template_id, book.page_size);
      setBook(regenerated);
      pushToast({ type: 'success', title: 'AI Auto-Layout regenerated' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Layout failed', description: String(err) });
    }
  };

  const handleGenerateStory = async () => {
    setGeneratingStory(true);
    try {
      const res = await api.generateStory(book.project_id, book.id);
      updateStory(res.story);
      pushToast({ type: 'success', title: 'Travel story generated' });
    } catch (err) {
      pushToast({ type: 'error', title: 'Story generation failed', description: String(err) });
    } finally {
      setGeneratingStory(false);
    }
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      await api.updateBook(book.id, { pages: book.pages, story: book.story ?? undefined });
      const res = await api.generatePdf(book.id, 300);
      setBook({ ...book, pdf_path: res.pdf_url });
      pushToast({ type: 'success', title: '300-DPI Print PDF Ready!', description: 'Click Download PDF to save.' });
    } catch (err) {
      pushToast({ type: 'error', title: 'PDF export failed', description: String(err) });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-light-surface dark:bg-dark-surface">
      {/* Top Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-white/15 bg-white/85 dark:bg-dark-surface-container-low/85 backdrop-blur-2xl px-gutter-lg py-2.5">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-700 dark:text-dark-on-surface hover:bg-slate-200 dark:hover:bg-white/20"
            title="Back to Dashboard"
          >
            <BookOpen className="h-4 w-4 text-royal-blue dark:text-aurora-cyan" />
          </Link>
          <div>
            <h1 className="font-headline text-title-md text-slate-900 dark:text-dark-on-surface">{book.title}</h1>
            <p className="font-mono text-[11px] text-slate-500 dark:text-dark-on-surface-variant tabular-nums">
              {book.page_size} • {book.pages.length} pages • {book.template_id}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={undo}
            disabled={history.length === 0}
            title="Undo (Ctrl+Z)"
            className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Y)"
            className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            onClick={toggleSnap}
            title="Snap to Grid"
            className={`rounded-lg p-2 ${snapToGrid ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-950' : 'hover:bg-slate-100'}`}
          >
            <Grid className="h-4 w-4" />
          </button>
          <button onClick={() => setZoom(zoom - 0.1)} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(zoom + 0.1)} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
            <ZoomIn className="h-4 w-4" />
          </button>

          <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

          <button
            onClick={handleGenerateLayout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/60 px-3 py-1.5 text-xs font-semibold text-[#7C3AED]"
          >
            <Sparkles className="h-3.5 w-3.5" /> Generate Layout
          </button>
          <button
            onClick={() => setStoryOpen(!storyOpen)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
          >
            <Wand2 className="h-3.5 w-3.5" /> Travel Story
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-900"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save'}
          </button>
          <Link
            href={`/preview/${book.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-white/20 bg-white/60 dark:bg-white/10 px-3.5 py-1.5 font-label text-label-sm hover:bg-white dark:hover:bg-white/20"
          >
            <Eye className="h-3.5 w-3.5 text-aurora-cyan" /> 3D Flip
          </Link>
          <button
            onClick={handleExportPdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-full bg-royal-blue px-4 py-1.5 font-label text-label-sm text-white shadow-[0_8px_24px_rgba(37,99,235,0.35)] hover:bg-light-primary"
          >
            {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
            Export 300-DPI PDF
          </button>
          {book.pdf_path && (
            <a
              href={`${API_BASE_URL}/books/${book.id}/download`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" /> Download PDF
            </a>
          )}
        </div>
      </div>

      {/* Main 3-Column Studio Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Photos Tray */}
        <aside className="w-60 border-r border-slate-200 dark:border-white/15 bg-white/80 dark:bg-dark-surface-container-low/75 p-3 overflow-y-auto hidden lg:block">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Project Photos ({photos.length})
          </p>
          <p className="text-[11px] text-slate-400 mb-3">
            Select a photo slot on canvas, then click a photo below to replace it.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {photos.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  if (selectedSlot) {
                    updatePhotoSlot(selectedSlot.id, {
                      photoId: p.id,
                      photoUrl: p.file_path,
                      caption: p.caption,
                    });
                    pushToast({ type: 'info', title: 'Slot photo replaced' });
                  } else {
                    pushToast({ type: 'warning', title: 'Select a photo slot on the canvas first' });
                  }
                }}
                className="group relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 aspect-square"
              >
                <img src={assetUrl(p.thumbnail_path)} alt={p.original_filename} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </aside>

        {/* Center: Konva Canvas + Page Strip */}
        <div className="flex-1 flex flex-col bg-slate-100 dark:bg-dark-surface overflow-hidden">
          <div className="flex-1 overflow-auto flex items-center justify-center p-6">
            {currentPage && <KonvaBookCanvas page={currentPage} />}
          </div>

          {/* Bottom Page Thumbnails */}
          <div className="h-24 border-t border-slate-200 dark:border-white/15 bg-white/85 dark:bg-dark-surface-container-low/85 backdrop-blur-xl px-4 flex items-center gap-2.5 overflow-x-auto">
            {book.pages.map((pg, idx) => (
              <button
                key={pg.id}
                onClick={() => setCurrentPage(idx)}
                className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition-all ${
                  idx === currentPageIndex
                    ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB]'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <p className="text-[10px] font-bold uppercase text-slate-400">Page {pg.pageNumber}</p>
                <p className="text-xs font-semibold truncate max-w-[110px]">{pg.title}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Element Inspector & Layers */}
        <aside className="w-72 border-l border-slate-200 dark:border-white/15 bg-white/80 dark:bg-dark-surface-container-low/75 p-4 overflow-y-auto space-y-6">
          {/* AI Story Assistant Card (Stitch) */}
          <div className="rounded-lg bg-gradient-to-br from-royal-blue/15 to-electric-purple/15 border border-white/20 p-3.5 flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-royal-blue dark:text-aurora-cyan" />
              <span className="font-label text-label-sm text-slate-900 dark:text-dark-on-surface">
                AI Story Assistant
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-dark-on-surface-variant">
              Regenerate travel narrative or edit daily chapter highlights.
            </p>
            <button
              onClick={() => setStoryOpen(true)}
              className="w-full py-1.5 rounded-full bg-royal-blue text-white font-label text-label-sm hover:bg-light-primary transition-colors"
            >
              Open Story Editor
            </button>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" /> Layers ({currentPage?.title})
            </h2>
            <div className="space-y-1.5">
              {currentPage?.photoSlots.map((s, idx) => (
                <div
                  key={s.id}
                  onClick={() => useBookEditorStore.getState().selectElement(s.id, 'photo')}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs cursor-pointer ${
                    selectedElementId === s.id ? 'bg-blue-50 text-[#2563EB] font-semibold dark:bg-blue-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>Photo Slot {idx + 1}</span>
                  <div className="flex gap-1">
                    <button onClick={() => moveLayerOrder('up')} title="Bring Forward">
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button onClick={() => moveLayerOrder('down')} title="Send Backward">
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
              {currentPage?.textAreas.map((t, idx) => (
                <div
                  key={t.id}
                  onClick={() => useBookEditorStore.getState().selectElement(t.id, 'text')}
                  className={`rounded-lg px-2.5 py-1.5 text-xs cursor-pointer truncate ${
                    selectedElementId === t.id ? 'bg-blue-50 text-[#2563EB] font-semibold dark:bg-blue-950' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  Text {idx + 1}: {t.text.slice(0, 22)}
                </div>
              ))}
            </div>
          </div>

          {selectedSlot && (
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Photo Slot Controls</h3>
              <div>
                <label className="text-xs text-slate-500">Crop Zoom ({(selectedSlot.scale ?? 1).toFixed(2)}x)</label>
                <input
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.05"
                  value={selectedSlot.scale ?? 1}
                  onChange={(e) => updatePhotoSlot(selectedSlot.id, { scale: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500">Rotate ({selectedSlot.rotation || 0}°)</label>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    onClick={() => updatePhotoSlot(selectedSlot.id, { rotation: ((selectedSlot.rotation || 0) + 15) % 360 })}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs"
                  >
                    <RotateCw className="h-3.5 w-3.5" /> +15°
                  </button>
                  <button
                    onClick={() => updatePhotoSlot(selectedSlot.id, { rotation: 0 })}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs"
                  >
                    Reset
                  </button>
                </div>
              </div>
              <button
                onClick={deleteSelected}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs font-semibold text-[#DC2626]"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Slot
              </button>
            </div>
          )}

          {selectedText && (
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Text Controls</h3>
              <textarea
                rows={4}
                value={selectedText.text}
                onChange={(e) => updateTextArea(selectedText.id, { text: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs"
              />
              <div>
                <label className="text-xs text-slate-500">Font Size ({selectedText.fontSize}px)</label>
                <input
                  type="range"
                  min="10"
                  max="48"
                  value={selectedText.fontSize}
                  onChange={(e) => updateTextArea(selectedText.id, { fontSize: parseInt(e.target.value, 10) })}
                  className="w-full"
                />
              </div>
              <button
                onClick={deleteSelected}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs font-semibold text-[#DC2626]"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Text
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Editable Travel Story Drawer */}
      {storyOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="w-full max-w-md bg-white dark:bg-slate-950 h-full p-6 overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">AI Travel Story</h2>
              <button onClick={() => setStoryOpen(false)} className="text-xs font-semibold text-slate-500">
                Close
              </button>
            </div>

            <button
              onClick={handleGenerateStory}
              disabled={generatingStory}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2.5 text-xs font-semibold text-white"
            >
              {generatingStory ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Regenerate Story with Local AI
            </button>

            {book.story && (
              <div className="space-y-4 text-sm">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Trip Title</label>
                  <input
                    value={book.story.trip_title}
                    onChange={(e) => updateStory({ ...(book.story as TravelStory), trip_title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Introduction</label>
                  <textarea
                    rows={3}
                    value={book.story.introduction}
                    onChange={(e) => updateStory({ ...(book.story as TravelStory), introduction: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Favorite Moment</label>
                  <textarea
                    rows={2}
                    value={book.story.favorite_moment}
                    onChange={(e) => updateStory({ ...(book.story as TravelStory), favorite_moment: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Ending</label>
                  <textarea
                    rows={2}
                    value={book.story.ending}
                    onChange={(e) => updateStory({ ...(book.story as TravelStory), ending: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
