import { create } from 'zustand';
import type { Book, BookPage, PhotoSlot, TextAreaElement, TravelStory } from '../../../shared/types';

interface EditorState {
  book: Book | null;
  currentPageIndex: number;
  selectedElementId: string | null;
  selectedElementKind: 'photo' | 'text' | null;
  snapToGrid: boolean;
  zoom: number;
  history: BookPage[][];
  future: BookPage[][];

  setBook: (book: Book) => void;
  setCurrentPage: (index: number) => void;
  selectElement: (id: string | null, kind: 'photo' | 'text' | null) => void;
  toggleSnap: () => void;
  setZoom: (zoom: number) => void;
  updatePhotoSlot: (slotId: string, patch: Partial<PhotoSlot>) => void;
  updateTextArea: (textId: string, patch: Partial<TextAreaElement>) => void;
  deleteSelected: () => void;
  moveLayerOrder: (direction: 'up' | 'down') => void;
  updateStory: (story: TravelStory) => void;
  undo: () => void;
  redo: () => void;
}

function clonePages(pages: BookPage[]): BookPage[] {
  return JSON.parse(JSON.stringify(pages)) as BookPage[];
}

export const useBookEditorStore = create<EditorState>((set, get) => ({
  book: null,
  currentPageIndex: 0,
  selectedElementId: null,
  selectedElementKind: null,
  snapToGrid: true,
  zoom: 1,
  history: [],
  future: [],

  setBook: (book) =>
    set({
      book,
      currentPageIndex: 0,
      selectedElementId: null,
      selectedElementKind: null,
      history: [],
      future: [],
    }),

  setCurrentPage: (index) =>
    set({ currentPageIndex: index, selectedElementId: null, selectedElementKind: null }),

  selectElement: (id, kind) => set({ selectedElementId: id, selectedElementKind: kind }),

  toggleSnap: () => set((s) => ({ snapToGrid: !s.snapToGrid })),

  setZoom: (zoom) => set({ zoom: Math.max(0.5, Math.min(2.0, zoom)) }),

  updatePhotoSlot: (slotId, patch) => {
    const { book, currentPageIndex, history } = get();
    if (!book) return;
    const prevPages = clonePages(book.pages);
    const nextPages = clonePages(book.pages);
    const page = nextPages[currentPageIndex];
    if (!page) return;
    page.photoSlots = page.photoSlots.map((slot) =>
      slot.id === slotId ? { ...slot, ...patch } : slot
    );
    set({
      book: { ...book, pages: nextPages },
      history: [...history.slice(-24), prevPages],
      future: [],
    });
  },

  updateTextArea: (textId, patch) => {
    const { book, currentPageIndex, history } = get();
    if (!book) return;
    const prevPages = clonePages(book.pages);
    const nextPages = clonePages(book.pages);
    const page = nextPages[currentPageIndex];
    if (!page) return;
    page.textAreas = page.textAreas.map((ta) => (ta.id === textId ? { ...ta, ...patch } : ta));
    set({
      book: { ...book, pages: nextPages },
      history: [...history.slice(-24), prevPages],
      future: [],
    });
  },

  deleteSelected: () => {
    const { book, currentPageIndex, selectedElementId, selectedElementKind, history } = get();
    if (!book || !selectedElementId) return;
    const prevPages = clonePages(book.pages);
    const nextPages = clonePages(book.pages);
    const page = nextPages[currentPageIndex];
    if (!page) return;
    if (selectedElementKind === 'photo') {
      page.photoSlots = page.photoSlots.filter((s) => s.id !== selectedElementId);
    } else if (selectedElementKind === 'text') {
      page.textAreas = page.textAreas.filter((t) => t.id !== selectedElementId);
    }
    set({
      book: { ...book, pages: nextPages },
      selectedElementId: null,
      selectedElementKind: null,
      history: [...history.slice(-24), prevPages],
      future: [],
    });
  },

  moveLayerOrder: (direction) => {
    const { book, currentPageIndex, selectedElementId, selectedElementKind, history } = get();
    if (!book || !selectedElementId || selectedElementKind !== 'photo') return;
    const prevPages = clonePages(book.pages);
    const nextPages = clonePages(book.pages);
    const page = nextPages[currentPageIndex];
    if (!page) return;
    const idx = page.photoSlots.findIndex((s) => s.id === selectedElementId);
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx + 1 : idx - 1;
    if (swapIdx < 0 || swapIdx >= page.photoSlots.length) return;
    const [item] = page.photoSlots.splice(idx, 1);
    page.photoSlots.splice(swapIdx, 0, item);
    set({
      book: { ...book, pages: nextPages },
      history: [...history.slice(-24), prevPages],
      future: [],
    });
  },

  updateStory: (story) => {
    const { book } = get();
    if (!book) return;
    set({ book: { ...book, story } });
  },

  undo: () => {
    const { book, history, future } = get();
    if (!book || history.length === 0) return;
    const previous = history[history.length - 1];
    set({
      book: { ...book, pages: previous },
      history: history.slice(0, -1),
      future: [clonePages(book.pages), ...future],
    });
  },

  redo: () => {
    const { book, history, future } = get();
    if (!book || future.length === 0) return;
    const next = future[0];
    set({
      book: { ...book, pages: next },
      history: [...history, clonePages(book.pages)],
      future: future.slice(1),
    });
  },
}));
