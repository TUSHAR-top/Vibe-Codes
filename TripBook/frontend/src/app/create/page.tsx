'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  FolderUp,
  ImagePlus,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { api, assetUrl, type UploadResponse } from '@/lib/api';
import { useToastStore } from '@/store/useToastStore';
import type { PageSizeKey, PhotoMetadata, TemplateDefinition, TravelType } from '../../../../shared/types';

interface Step1Form {
  name: string;
  trip_name: string;
  destination: string;
  start_date: string;
  end_date: string;
  travel_type: TravelType;
}

const TRAVEL_TYPES: TravelType[] = ['Solo', 'Couple', 'Family', 'Friends', 'Adventure', 'Business'];
const PAGE_SIZES: Array<{ key: PageSizeKey; label: string }> = [
  { key: 'Hardcover', label: 'Hardcover (220×280mm)' },
  { key: 'A4', label: 'A4 Portrait (210×297mm)' },
  { key: 'Square', label: 'Square (210×210mm)' },
  { key: 'Landscape', label: 'Landscape (297×210mm)' },
  { key: 'Portrait', label: 'Portrait (200×260mm)' },
];

function CreateBookWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pushToast = useToastStore((s) => s.push);

  const initialTemplate = searchParams.get('template') || 'japan';
  const existingProjectId = searchParams.get('projectId');

  const [step, setStep] = useState<1 | 2 | 3>(existingProjectId ? 3 : 1);
  const [templates, setTemplates] = useState<TemplateDefinition[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>(initialTemplate);
  const [selectedPageSize, setSelectedPageSize] = useState<PageSizeKey>('Hardcover');
  const [projectId, setProjectId] = useState<string | null>(existingProjectId);

  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [uploadedPhotos, setUploadedPhotos] = useState<PhotoMetadata[]>([]);
  const [aiSummary, setAiSummary] = useState<UploadResponse['ai_summary'] | null>(null);
  const [uploadErrors, setUploadErrors] = useState<Array<{ filename: string; error: string }>>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Step1Form>({
    defaultValues: {
      name: 'My Kyoto MemoryBook',
      trip_name: 'Autumn Light in Kyoto',
      destination: 'Japan',
      start_date: '2026-10-14',
      end_date: '2026-10-24',
      travel_type: 'Couple',
    },
  });
  const watchedTripName = watch('trip_name');
  const watchedDestination = watch('destination');

  useEffect(() => {
    api.getTemplates().then(setTemplates).catch(() => {});
  }, []);

  useEffect(() => {
    if (!existingProjectId) return;
    api
      .getProjectPhotos(existingProjectId)
      .then((photos) => {
        setUploadedPhotos(photos);
        if (photos.length > 0) {
          const dupes = photos.filter((p) => p.is_duplicate).length;
          const blurry = photos.filter((p) => p.is_blurry && !p.is_duplicate).length;
          const selected = photos.filter((p) => p.is_selected).length;
          const avg =
            photos.reduce((acc, p) => acc + p.quality_score, 0) / Math.max(photos.length, 1);
          setAiSummary({
            images_uploaded: photos.length,
            duplicates_removed: dupes,
            blurred_removed: blurry,
            best_photos_selected: selected,
            average_quality: Math.round(avg * 10) / 10,
          });
        }
      })
      .catch(() => {});
  }, [existingProjectId]);

  const [step1Data, setStep1Data] = useState<Step1Form | null>(null);

  const onStep1Submit = (data: Step1Form) => {
    setStep1Data(data);
    setStep(2);
  };

  const handleConfirmTemplate = async () => {
    if (!step1Data) return;
    try {
      const created = await api.createProject({
        ...step1Data,
        template_id: selectedTemplate,
        page_size: selectedPageSize,
      });
      setProjectId(created.id);
      setStep(3);
      pushToast({ type: 'success', title: 'Project created', description: created.name });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Failed to create project',
        description: err instanceof Error ? err.message : 'Backend error',
      });
    }
  };

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const valid: File[] = [];
    Array.from(incoming).forEach((f) => {
      if (!f.type.startsWith('image/')) return;
      if (f.size > 15 * 1024 * 1024) {
        pushToast({
          type: 'warning',
          title: 'Large image detected',
          description: `${f.name} is ${(f.size / (1024 * 1024)).toFixed(1)} MB. Processing may take longer.`,
        });
      }
      valid.push(f);
    });
    setQueuedFiles((prev) => [...prev, ...valid]);
  };

  const handleUploadAndProcess = async (filesToUpload: File[] = queuedFiles) => {
    if (!projectId || filesToUpload.length === 0) return;
    setIsUploading(true);
    setUploadProgress(5);
    setUploadErrors([]);
    try {
      const res = await api.uploadPhotos(projectId, filesToUpload, (pct) => {
        setUploadProgress(Math.max(10, Math.min(90, pct)));
      });
      setUploadProgress(100);
      setUploadedPhotos((prev) => [...prev, ...res.photos]);
      setAiSummary(res.ai_summary);
      setUploadErrors(res.errors || []);
      setQueuedFiles([]);
      pushToast({
        type: 'success',
        title: 'AI Photo Processing Complete',
        description: `${res.ai_summary.best_photos_selected} best photos selected (${res.ai_summary.duplicates_removed} duplicates, ${res.ai_summary.blurred_removed} blurry filtered).`,
      });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Please retry.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveUploaded = async (photoId: string) => {
    try {
      await api.deletePhoto(photoId);
      setUploadedPhotos((prev) => prev.filter((p) => p.id !== photoId));
    } catch (err) {
      pushToast({ type: 'error', title: 'Could not remove photo', description: String(err) });
    }
  };

  const handleGenerateLayout = async () => {
    if (!projectId) return;
    setIsGenerating(true);
    try {
      const book = await api.generateLayout(projectId, selectedTemplate, selectedPageSize);
      pushToast({
        type: 'success',
        title: 'Book Layout & Story Generated!',
        description: `Created ${book.pages.length} pages.`,
      });
      router.push(`/studio/${book.id}`);
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Layout generation failed',
        description: err instanceof Error ? err.message : 'Error generating layout',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-royal-blue/20 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-electric-purple/15 blur-3xl" />
      </div>

      {/* Stitch Wizard Top Bar */}
      <header className="relative z-20 border-b border-slate-200 dark:border-white/15 bg-white/80 dark:bg-dark-surface-container-low/80 backdrop-blur-2xl">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-gutter-xs text-slate-600 dark:text-dark-on-surface-variant hover:text-slate-900 dark:hover:text-dark-on-surface"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="font-label text-label-lg">Dashboard</span>
          </Link>

          <nav aria-label="Book Creation Steps" className="hidden md:flex items-center gap-gutter-sm">
            {[
              { id: 1, num: '01', label: 'Trip Details' },
              { id: 2, num: '02', label: 'Template' },
              { id: 3, num: '03', label: 'Photo Upload' },
            ].map((s, idx) => (
              <div key={s.id} className="flex items-center gap-gutter-sm">
                {idx > 0 && <span className="w-4 h-px bg-slate-300 dark:bg-white/20" />}
                <div
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full ${
                    step === s.id
                      ? 'bg-royal-blue text-white'
                      : step > s.id
                      ? 'bg-success/20 text-success border border-success/40'
                      : 'bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 text-slate-500 dark:text-dark-on-surface-variant'
                  }`}
                >
                  <span className="font-mono text-mono-md tabular-nums">{s.num}</span>
                  <span className="font-label text-label-sm">{s.label}</span>
                </div>
              </div>
            ))}
          </nav>

          <span className="font-mono text-mono-md text-slate-500 dark:text-aurora-cyan tabular-nums">
            Step 0{step} / 03
          </span>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-6xl w-full px-gutter-md sm:px-gutter-xl py-gutter-xl">

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.form
            key="step1"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            onSubmit={handleSubmit(onStep1Submit)}
            className="glass-panel rounded-xl p-gutter-lg sm:p-gutter-xl space-y-6 shadow-[0_24px_60px_rgba(5,8,22,0.45)]"
          >
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-md text-royal-blue dark:text-aurora-cyan">Step 01 of 03</span>
              <h1 className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface">
                Tell Us About Your Journey
              </h1>
              <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                AI uses your destination and dates to tailor typography, maps, and chapter narratives.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-label text-label-lg mb-1.5">Project Name</label>
                  <input
                    {...register('name', { required: 'Project name is required' })}
                    className="w-full rounded-md border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-4 py-2.5 text-sm"
                    placeholder="e.g. Kyoto Autumn 2026"
                  />
                  {errors.name && <p className="mt-1 text-xs text-danger">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block font-label text-label-lg mb-1.5">Book Title</label>
                  <input
                    {...register('trip_name', { required: 'Trip name is required' })}
                    className="w-full rounded-md border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-4 py-2.5 text-sm"
                    placeholder="e.g. Autumn Light in Kyoto"
                  />
                  {errors.trip_name && <p className="mt-1 text-xs text-danger">{errors.trip_name.message}</p>}
                </div>
                <div>
                  <label className="block font-label text-label-lg mb-1.5">Destination</label>
                  <input
                    {...register('destination', { required: 'Destination is required' })}
                    className="w-full rounded-md border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-4 py-2.5 text-sm"
                    placeholder="e.g. Japan, Paris, Goa..."
                  />
                </div>
                <div>
                  <label className="block font-label text-label-lg mb-1.5">Travel Type</label>
                  <select
                    {...register('travel_type')}
                    className="w-full rounded-md border border-slate-200 dark:border-white/20 bg-white dark:bg-dark-surface-container px-4 py-2.5 text-sm"
                  >
                    {TRAVEL_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-lg mb-1.5">Start Date</label>
                  <input
                    type="date"
                    {...register('start_date', { required: true })}
                    className="w-full rounded-md border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-4 py-2.5 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-lg mb-1.5">End Date</label>
                  <input
                    type="date"
                    {...register('end_date', { required: true })}
                    className="w-full rounded-md border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-4 py-2.5 font-mono text-sm"
                  />
                </div>
              </div>

              {/* Live Cover Image Preview */}
              <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
                <span className="font-label text-label-lg text-slate-900 dark:text-dark-on-surface">
                  Cover Preview
                </span>
                <div className="relative rounded-xl overflow-hidden border border-white/25 shadow-[0_24px_50px_rgba(5,8,22,0.5)]">
                  <img
                    src={assetUrl('/assets/sample_photos/kyoto-bamboo.jpg')}
                    alt="Cover preview"
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-abyssal-navy/90 via-abyssal-navy/25 to-transparent p-gutter-lg flex flex-col justify-end">
                    <span className="font-mono text-mono-md text-aurora-cyan uppercase tabular-nums">
                      {watchedDestination || 'Destination'}
                    </span>
                    <div className="font-headline text-headline-md text-white">
                      {watchedTripName || 'Your Travel Story'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-white/15">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-royal-blue px-6 py-3 font-label text-label-lg text-white hover:bg-light-primary transition-colors"
              >
                Choose Template
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.form>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            className="space-y-6"
          >
            <div className="glass-card rounded-3xl p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold mb-3">Select Book Size</h2>
                <div className="grid gap-3 sm:grid-cols-5">
                  {PAGE_SIZES.map((sz) => (
                    <button
                      key={sz.key}
                      type="button"
                      onClick={() => setSelectedPageSize(sz.key)}
                      className={`rounded-xl border p-3 text-left text-xs font-semibold transition-all ${
                        selectedPageSize === sz.key
                          ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/60 text-[#2563EB]'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold mb-3">Choose a Country or Style Template</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {templates.map((tpl) => {
                    const active = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplate(tpl.id)}
                        className={`rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30 bg-blue-50/40 dark:bg-blue-950/30'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className="h-16 rounded-xl p-3 flex items-end justify-between mb-3"
                          style={{ backgroundColor: tpl.backgroundColor, color: tpl.textColor }}
                        >
                          <span className="font-bold text-sm">{tpl.name}</span>
                          <span
                            className="h-3.5 w-3.5 rounded-full"
                            style={{ backgroundColor: tpl.accentColor }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2">{tpl.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmTemplate}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:opacity-95"
                >
                  Create & Continue to Upload
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            className="grid gap-6 lg:grid-cols-12"
          >
            {/* Left: Upload & Thumbnails */}
            <div className="lg:col-span-8 space-y-6">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(e.dataTransfer.files);
                }}
                className="glass-card rounded-3xl border-2 border-dashed border-blue-300 dark:border-blue-800 p-8 text-center"
              >
                <UploadCloud className="mx-auto h-12 w-12 text-[#2563EB]" />
                <h2 className="mt-3 text-lg font-bold">Drag & Drop Your Travel Photos</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Supports JPEG, PNG, WebP • Multiple files or entire folders
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <ImagePlus className="h-4 w-4" /> Select Photos
                  </button>
                  <button
                    type="button"
                    onClick={() => folderInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold"
                  >
                    <FolderUp className="h-4 w-4" /> Upload Folder
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => addFiles(e.target.files)}
                />
                <input
                  ref={folderInputRef}
                  type="file"
                  multiple
                  // @ts-expect-error webkitdirectory is standard in Chromium/Edge/Firefox for folder uploads
                  webkitdirectory=""
                  className="hidden"
                  onChange={(e) => addFiles(e.target.files)}
                />
              </div>

              {/* Queued Files */}
              {queuedFiles.length > 0 && (
                <div className="glass-card rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{queuedFiles.length} photos queued for AI processing</span>
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => handleUploadAndProcess()}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                    >
                      {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                      {isUploading ? 'Processing...' : 'Upload & Run AI Curation'}
                    </button>
                  </div>
                  {isUploading && (
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-[#2563EB] transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                    {queuedFiles.map((f, idx) => (
                      <div key={`${f.name}-${idx}`} className="relative group rounded-xl overflow-hidden bg-slate-100 aspect-square">
                        <img src={URL.createObjectURL(f)} alt={f.name} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setQueuedFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload Errors */}
              {uploadErrors.length > 0 && (
                <div className="rounded-2xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-semibold text-[#DC2626]">
                      <AlertTriangle className="h-4 w-4" /> Some files were skipped
                    </span>
                    <button
                      type="button"
                      onClick={() => setUploadErrors([])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" /> Dismiss
                    </button>
                  </div>
                  {uploadErrors.map((er, i) => (
                    <p key={i} className="text-xs text-red-700 dark:text-red-300">
                      {er.filename}: {er.error}
                    </p>
                  ))}
                </div>
              )}

              {/* Uploaded Photos Grid */}
              {uploadedPhotos.length > 0 && (
                <div className="glass-card rounded-2xl p-5 space-y-4">
                  <h3 className="text-base font-bold">Processed Photos ({uploadedPhotos.length})</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {uploadedPhotos.map((p) => (
                      <div
                        key={p.id}
                        className={`relative group rounded-xl overflow-hidden border ${
                          p.is_selected
                            ? 'border-emerald-400/60'
                            : 'border-amber-400/60 opacity-70'
                        }`}
                      >
                        <img
                          src={assetUrl(p.thumbnail_path)}
                          alt={p.original_filename}
                          className="h-32 w-full object-cover"
                        />
                        <div className="p-2 bg-white dark:bg-slate-900 text-[11px]">
                          <p className="font-semibold truncate">{p.caption || p.original_filename}</p>
                          <div className="mt-1 flex items-center justify-between text-slate-500">
                            <span>Q: {p.quality_score}</span>
                            {p.is_duplicate && <span className="text-[#F59E0B] font-semibold">Duplicate</span>}
                            {p.is_blurry && !p.is_duplicate && <span className="text-[#DC2626] font-semibold">Blurry</span>}
                            {p.is_selected && <span className="text-[#16A34A] font-semibold">Selected</span>}
                          </div>
                        </div>
                        <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => setPreviewUrl(assetUrl(p.file_path))}
                            className="rounded-lg bg-black/65 p-1.5 text-white"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveUploaded(p.id)}
                            className="rounded-lg bg-red-600/85 p-1.5 text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: AI Panel */}
            <div className="lg:col-span-4 space-y-4">
              <div className="glass-card rounded-3xl p-6 space-y-5 sticky top-24">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[#7C3AED]" />
                  <h2 className="text-lg font-bold">AI Curation Panel</h2>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-slate-200/70 dark:border-slate-800">
                    <span className="text-slate-500">Images Uploaded</span>
                    <span className="font-bold">{aiSummary?.images_uploaded ?? uploadedPhotos.length}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200/70 dark:border-slate-800">
                    <span className="text-slate-500">Duplicates Removed</span>
                    <span className="font-bold text-[#F59E0B]">{aiSummary?.duplicates_removed ?? 0}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200/70 dark:border-slate-800">
                    <span className="text-slate-500">Blurred Removed</span>
                    <span className="font-bold text-[#DC2626]">{aiSummary?.blurred_removed ?? 0}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200/70 dark:border-slate-800">
                    <span className="text-slate-500">Best Photos Selected</span>
                    <span className="font-bold text-[#16A34A]">{aiSummary?.best_photos_selected ?? 0}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200/70 dark:border-slate-800">
                    <span className="text-slate-500">Average Quality</span>
                    <span className="font-bold">{aiSummary?.average_quality ?? 0} / 100</span>
                  </div>
                  <div className="pt-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Processing Progress</span>
                      <span className="font-semibold">{isUploading ? `${uploadProgress}%` : uploadedPhotos.length > 0 ? '100%' : 'Idle'}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED] transition-all"
                        style={{ width: `${isUploading ? uploadProgress : uploadedPhotos.length > 0 ? 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isGenerating || uploadedPhotos.length === 0}
                  onClick={handleGenerateLayout}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-5 py-3.5 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-50"
                >
                  {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {isGenerating ? 'Generating Book...' : 'Generate Layout & Open Studio'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Preview Modal */}
      {previewUrl && (
        <div
          onClick={() => setPreviewUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6"
        >
          <img src={previewUrl} alt="Preview" className="max-h-[85vh] max-w-[90vw] rounded-2xl shadow-2xl" />
        </div>
      )}
      </div>
    </div>
  );
}

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading wizard...</div>}>
      <CreateBookWizard />
    </Suspense>
  );
}
