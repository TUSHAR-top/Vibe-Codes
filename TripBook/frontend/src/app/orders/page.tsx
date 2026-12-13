'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Home, Package, ShieldCheck, Truck } from 'lucide-react';
import { StudioShell } from '@/components/StudioShell';
import { api, assetUrl } from '@/lib/api';

const STAGES = [
  { label: 'Ordered', date: 'Dec 10', status: 'done', icon: CheckCircle2 },
  { label: 'Printing', date: 'Dec 11', status: 'done', icon: CheckCircle2 },
  { label: 'Quality Check', date: 'In Progress', status: 'active', icon: ShieldCheck },
  { label: 'Packed', date: 'Pending', status: 'pending', icon: Package },
  { label: 'Shipped', date: 'Pending', status: 'pending', icon: Truck },
  { label: 'Delivered', date: 'Dec 18', status: 'pending', icon: Home },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    api.getOrders().then(setOrders).catch(() => {});
  }, []);

  return (
    <StudioShell>
      <div className="flex flex-col gap-gutter-xl max-w-5xl">
        <header className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface">
            Print &amp; Delivery Tracker
          </h1>
          <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
            Follow each handcrafted linen hardcover from bindery to your doorstep.
          </p>
        </header>

        {/* Active Order Card with 6-Stage Timeline */}
        <section className="glass-card rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-xl">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <img
                src={assetUrl('/assets/sample_photos/kyoto-bamboo.jpg')}
                alt="Kyoto & Tokyo Autumn Escape"
                className="w-16 h-16 rounded-md object-cover border border-white/20"
              />
              <div>
                <div className="font-mono text-mono-md text-royal-blue dark:text-aurora-cyan tabular-nums">
                  Order #MB-8492
                </div>
                <h2 className="font-headline text-title-lg text-slate-900 dark:text-dark-on-surface">
                  Kyoto &amp; Tokyo Autumn Escape
                </h2>
                <div className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                  Italian Linen Hardcover • $49
                </div>
              </div>
            </div>
            <span className="px-3.5 py-1 rounded-full bg-royal-blue/15 dark:bg-royal-blue/25 border border-royal-blue font-label text-label-sm text-royal-blue dark:text-dark-on-surface">
              Est. Arrival Dec 18
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-gutter-sm">
            {STAGES.map((st) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.label}
                  className={`rounded-lg p-gutter-sm flex flex-col gap-1 border ${
                    st.status === 'done'
                      ? 'bg-emerald-500/10 border-success/40'
                      : st.status === 'active'
                      ? 'bg-royal-blue/15 dark:bg-royal-blue/25 border-royal-blue'
                      : 'bg-slate-100/70 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 dark:text-dark-on-surface-variant'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      st.status === 'done'
                        ? 'text-success'
                        : st.status === 'active'
                        ? 'text-royal-blue dark:text-aurora-cyan'
                        : ''
                    }`}
                  />
                  <span className="font-label text-label-sm text-slate-900 dark:text-dark-on-surface">
                    {st.label}
                  </span>
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      st.status === 'active'
                        ? 'text-royal-blue dark:text-aurora-cyan'
                        : 'text-slate-500 dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {st.date}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Orders List from SQLite */}
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-slate-900 dark:text-dark-on-surface">
            All Print Orders ({orders.length})
          </h2>
          {orders.map((o) => (
            <div
              key={String(o.id)}
              className="glass-card rounded-xl p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-md">
                <img
                  src={assetUrl('/assets/sample_photos/arashiyama-river.jpg')}
                  alt={String(o.book_title)}
                  className="w-14 h-14 rounded-md object-cover border border-white/15"
                />
                <div>
                  <div className="font-mono text-mono-md text-slate-500 dark:text-dark-on-surface-variant tabular-nums">
                    Order #{String(o.id).slice(0, 8)} • {String(o.format)} • ${String(o.amount_usd)}
                  </div>
                  <h3 className="font-headline text-title-md text-slate-900 dark:text-dark-on-surface">
                    {String(o.book_title)}
                  </h3>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-success/20 text-success font-label text-label-sm capitalize">
                {String(o.status).replace('_', ' ')}
              </span>
            </div>
          ))}
        </section>
      </div>
    </StudioShell>
  );
}
