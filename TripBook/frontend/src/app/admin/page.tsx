'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Activity,
  BookOpen,
  Cpu,
  FolderKanban,
  HardDrive,
  Palette,
  Settings,
  ShoppingBag,
  Terminal,
} from 'lucide-react';
import { api } from '@/lib/api';
import { StudioShell } from '@/components/StudioShell';

type AdminTab = 'projects' | 'books' | 'templates' | 'jobs' | 'logs' | 'storage' | 'settings' | 'orders';

function AdminContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as AdminTab) || 'projects';
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    api.getAdminOverview().then(setData).catch(() => {});
    api.getOrders().then(setOrders).catch(() => {});
  }, []);

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'books', label: 'Books', icon: BookOpen },
    { id: 'templates', label: 'Templates', icon: Palette },
    { id: 'jobs', label: 'Image Jobs', icon: Cpu },
    { id: 'logs', label: 'Logs', icon: Terminal },
    { id: 'storage', label: 'Storage', icon: HardDrive },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const stats = (data?.stats as Record<string, number>) || {};
  const projects = (data?.projects as Array<Record<string, string>>) || [];
  const books = (data?.books as Array<Record<string, string>>) || [];
  const jobs = (data?.jobs as Array<Record<string, unknown>>) || [];
  const logs = (data?.logs as Array<Record<string, string>>) || [];
  const settings = (data?.settings as Record<string, unknown>) || {};

  return (
    <StudioShell>
      <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Admin Panel</h1>
          <p className="mt-1 text-sm text-slate-500">
            System health, SQLite projects, AI processing jobs, logs, storage, and local Ollama settings.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-[#16A34A]">
          <Activity className="h-3.5 w-3.5" /> Local Mode Active
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="glass-card rounded-3xl p-6 overflow-x-auto">
        {tab === 'projects' && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="pb-3">Name</th>
                <th className="pb-3">Destination</th>
                <th className="pb-3">Template</th>
                <th className="pb-3">Size</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
              {projects.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 font-semibold">{p.name}</td>
                  <td className="py-3">{p.destination}</td>
                  <td className="py-3 capitalize">{p.template_id}</td>
                  <td className="py-3">{p.page_size}</td>
                  <td className="py-3 capitalize">{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'books' && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="pb-3">Title</th>
                <th className="pb-3">Template</th>
                <th className="pb-3">Page Size</th>
                <th className="pb-3">PDF</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
              {books.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 font-semibold">{b.title}</td>
                  <td className="py-3 capitalize">{b.template_id}</td>
                  <td className="py-3">{b.page_size}</td>
                  <td className="py-3">{b.pdf_path ? 'Generated' : 'Not exported'}</td>
                  <td className="py-3">
                    <Link href={`/studio/${b.id}`} className="text-[#2563EB] font-semibold hover:underline">
                      Open Studio
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'templates' && (
          <div className="space-y-2 text-sm">
            <p className="font-semibold">Loaded Templates: {String(data?.templates_count ?? 14)}</p>
            <p className="text-slate-500">
              All JSON templates are stored in <code className="font-mono">templates/</code> and synced to SQLite.
            </p>
            <Link href="/templates" className="inline-block text-[#2563EB] font-semibold hover:underline">
              Browse Template Gallery →
            </Link>
          </div>
        )}

        {tab === 'jobs' && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="pb-3">Job Type</th>
                <th className="pb-3">Uploaded</th>
                <th className="pb-3">Duplicates</th>
                <th className="pb-3">Blurry</th>
                <th className="pb-3">Selected</th>
                <th className="pb-3">Avg Quality</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
              {jobs.map((j) => (
                <tr key={String(j.id)}>
                  <td className="py-3 font-semibold">{String(j.job_type)}</td>
                  <td className="py-3">{String(j.images_uploaded)}</td>
                  <td className="py-3">{String(j.duplicates_removed)}</td>
                  <td className="py-3">{String(j.blurred_removed)}</td>
                  <td className="py-3 text-[#16A34A] font-semibold">{String(j.best_photos_selected)}</td>
                  <td className="py-3">{String(j.average_quality)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'logs' && (
          <div className="space-y-2 font-mono text-xs">
            {logs.map((l) => (
              <div key={l.id} className="rounded-lg bg-slate-50 dark:bg-slate-900 p-2.5 flex gap-3">
                <span className="font-bold text-[#2563EB]">[{l.level}]</span>
                <span className="text-slate-400">{l.source}:</span>
                <span className="flex-1">{l.message}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'storage' && (
          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4">
              <p className="text-slate-500 text-xs">Total Storage Used</p>
              <p className="text-2xl font-bold mt-1">{stats.storage_used_mb ?? 0} MB</p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4">
              <p className="text-slate-500 text-xs">Photos Stored</p>
              <p className="text-2xl font-bold mt-1">{stats.photos_uploaded ?? 0}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4">
              <p className="text-slate-500 text-xs">Books Generated</p>
              <p className="text-2xl font-bold mt-1">{stats.books_created ?? 0}</p>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="pb-3">Order ID</th>
                <th className="pb-3">Book</th>
                <th className="pb-3">Format</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
              {orders.map((o) => (
                <tr key={String(o.id)}>
                  <td className="py-3 font-mono text-xs">{String(o.id).slice(0, 8)}</td>
                  <td className="py-3 font-semibold">{String(o.book_title)}</td>
                  <td className="py-3">{String(o.format)}</td>
                  <td className="py-3">${String(o.amount_usd)}</td>
                  <td className="py-3 capitalize">{String(o.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'settings' && (
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            {Object.entries(settings).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3.5 flex justify-between">
                <span className="font-mono text-xs text-slate-500">{k}</span>
                <span className="font-semibold">{String(v)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </StudioShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading admin...</div>}>
      <AdminContent />
    </Suspense>
  );
}
