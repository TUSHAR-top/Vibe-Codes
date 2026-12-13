'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CloudUpload,
  Eye,
  Filter,
  Globe2,
  History,
  LayoutDashboard,
  Map,
  Palette,
  PenTool,
  PlaneTakeoff,
  Play,
  QrCode,
  Sparkles,
  Star,
  Timer,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { assetUrl } from '@/lib/api';

const PIPELINE_STEPS = [
  { label: 'Upload Photos', icon: CloudUpload, color: 'text-aurora-cyan' },
  { label: 'AI Selects Best', icon: Filter, color: 'text-dark-primary' },
  { label: 'Creates Layouts', icon: LayoutDashboard, color: 'text-dark-secondary' },
  { label: 'Writes Captions', icon: PenTool, color: 'text-aurora-cyan' },
  { label: 'Generates Book', icon: Sparkles, color: 'text-white', highlight: true },
  { label: '3D Preview', icon: Eye, color: 'text-dark-primary' },
  { label: 'Printed Book', icon: BookOpen, color: 'text-success' },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI Layout Generation',
    desc: 'Balances full-bleed landscapes with editorial grids and generous gallery margins.',
  },
  {
    icon: Filter,
    title: 'Smart Photo Selection',
    desc: 'Automatically removes blurry shots, near-duplicates, and accidental pocket frames.',
  },
  {
    icon: History,
    title: 'Travel Stories',
    desc: 'Composes poetic chapter intros and location-aware captions from your photo timestamps.',
  },
  {
    icon: Palette,
    title: 'Premium Templates',
    desc: 'Minimal, Luxury, Adventure, Scrapbook, and Magazine spreads designed by editorial directors.',
  },
  {
    icon: BookOpen,
    title: 'Luxury Hardcover Printing',
    desc: 'Lay-flat museum-grade paper, Italian linen binding, and 300-DPI print-ready PDF export.',
  },
  {
    icon: QrCode,
    title: 'QR Video Memories',
    desc: 'Architecture ready to link printed pages with live travel clips and ambient soundscapes.',
  },
  {
    icon: Globe2,
    title: 'Country Themes',
    desc: 'Bespoke typography and color palettes tailored for Japan, Italy, France, Switzerland, and India.',
  },
  {
    icon: Timer,
    title: 'Timeline Pages',
    desc: 'Automatic day-by-day chapter dividers with EXIF timestamps and journey milestones.',
  },
  {
    icon: Map,
    title: 'Interactive Maps',
    desc: 'Minimalist destination map plates ready for route pins and GPS storytelling.',
  },
];

const DESTINATIONS = [
  {
    id: 'japan',
    edition: 'Wabi-Sabi Linen Edition',
    name: 'Japan',
    desc: 'Serene vertical margins, sakura ink accents, and clean Tokyo-to-Kyoto route maps.',
    img: '/assets/sample_photos/kyoto-bamboo.jpg',
    gradient: 'from-rose-950 via-slate-900 to-amber-950',
  },
  {
    id: 'italy',
    edition: 'Riviera Editorial Edition',
    name: 'Italy',
    desc: 'Sun-drenched coastal spreads with classic serif drop-caps and terracotta borders.',
    img: '/assets/sample_photos/arashiyama-river.jpg',
    gradient: 'from-orange-950 via-stone-900 to-emerald-950',
  },
  {
    id: 'paris',
    edition: 'Atelier Parisien Edition',
    name: 'France',
    desc: 'High-fashion gallery whitespace paired with timeless Haussmann monochrome plates.',
    img: '/assets/sample_photos/gion-lanterns.jpg',
    gradient: 'from-pink-950 via-slate-900 to-indigo-950',
  },
  {
    id: 'switzerland',
    edition: 'Alpine Panorama Edition',
    name: 'Switzerland',
    desc: 'Wide lay-flat panoramic spreads built for dramatic ridge lines and glacial lakes.',
    img: '/assets/sample_photos/tokyo-skyline.jpg',
    gradient: 'from-sky-950 via-slate-900 to-blue-950',
  },
  {
    id: 'thailand',
    edition: 'Tropical Sanctuary Edition',
    name: 'Thailand',
    desc: 'Warm organic framing with botanical accents for island retreats and surf journals.',
    img: '/assets/sample_photos/nara-park.jpg',
    gradient: 'from-emerald-950 via-teal-950 to-slate-900',
  },
  {
    id: 'dubai',
    edition: 'Desert Horizon Edition',
    name: 'Dubai',
    desc: 'Sleek architectural grids with metallic gold foil details and night-sky contrast.',
    img: '/assets/sample_photos/fushimi-torii.jpg',
    gradient: 'from-amber-950 via-zinc-900 to-slate-950',
  },
];

const PRICING = [
  {
    name: 'Starter',
    price: '$49',
    desc: '32 pages • Soft-touch matte hardcover for weekend escapes.',
    cta: 'Select Starter',
    featured: false,
  },
  {
    name: 'Premium',
    price: '$89',
    badge: 'Most Popular',
    desc: '60 lay-flat pages • Italian linen cover, AI captions & 300-DPI PDF.',
    cta: 'Choose Premium',
    featured: true,
  },
  {
    name: 'Luxury',
    price: '$149',
    desc: '100 archival pages • Foil-stamped spine, slipcase & express courier.',
    cta: 'Select Luxury',
    featured: false,
  },
  {
    name: 'Collector Edition',
    price: '$249',
    desc: '160 museum cotton pages • Handcrafted cloth box & 2 gift copies.',
    cta: 'Select Collector',
    featured: false,
  },
];

const TESTIMONIALS = [
  {
    quote:
      'I dropped 900 Japan photos in and got a Kyoto linen book that looks like a Taschen art monograph on our coffee table.',
    name: 'Elena Vance',
    trip: 'Kyoto & Naoshima Trip',
    initials: 'EV',
  },
  {
    quote:
      'Our Dolomites spread and automatic day-by-day timeline made my parents cry. The local AI curation saved hours.',
    name: 'Marcus Chen',
    trip: 'Swiss & Italian Alps',
    initials: 'MC',
  },
  {
    quote:
      'Finally a photobook studio that feels like Canva meets Apple. The 3D page-flip preview and Konva editor are pure magic.',
    name: 'Aria Kapoor',
    trip: 'Santorini & Amalfi',
    initials: 'AK',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen relative overflow-x-hidden bg-light-surface dark:bg-dark-surface">
      {/* Ambient Aurora Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 -left-32 w-96 h-96 rounded-full bg-royal-blue/25 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-electric-purple/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 rounded-full bg-aurora-cyan/15 blur-3xl" />
      </div>

      <Navbar />

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-xl pt-gutter-xl pb-section">
          <div className="relative rounded-xl overflow-hidden border border-white/20 shadow-[0_30px_80px_rgba(5,8,22,0.55)] min-h-[580px] flex items-center bg-gradient-to-br from-abyssal-navy via-[#0F1B4C] to-[#23104A]">
            <img
              src={assetUrl('/assets/sample_photos/kyoto-bamboo.jpg')}
              alt="Golden hour travel memories"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-abyssal-navy/95 via-abyssal-navy/75 to-abyssal-navy/35" />

            {/* Floating Travel Postcards */}
            <div className="hidden lg:block absolute right-10 top-10 w-44 rounded-md overflow-hidden border border-white/25 bg-abyssal-navy/80 backdrop-blur-xl p-1.5 shadow-[0_24px_50px_rgba(5,8,22,0.6)] animate-float-slow">
              <img
                src={assetUrl('/assets/sample_photos/fushimi-torii.jpg')}
                alt="Kyoto torii gates"
                className="w-full h-44 object-cover rounded-sm"
              />
              <div className="px-2 py-1.5 flex items-center justify-between">
                <span className="font-label text-label-sm text-white">Kyoto, JP</span>
                <span className="font-mono text-mono-md text-aurora-cyan tabular-nums">48p</span>
              </div>
            </div>

            <div className="hidden lg:block absolute right-60 bottom-10 w-40 rounded-md overflow-hidden border border-white/25 bg-abyssal-navy/80 backdrop-blur-xl p-1.5 shadow-[0_24px_50px_rgba(5,8,22,0.6)] animate-float-reverse">
              <img
                src={assetUrl('/assets/sample_photos/arashiyama-river.jpg')}
                alt="Santorini & river sunset"
                className="w-full h-40 object-cover rounded-sm"
              />
              <div className="px-2 py-1.5 flex items-center justify-between">
                <span className="font-label text-label-sm text-white">Santorini</span>
                <span className="font-mono text-mono-md text-dark-secondary tabular-nums">36p</span>
              </div>
            </div>

            <div className="hidden xl:block absolute right-12 bottom-8 w-36 rounded-md overflow-hidden border border-white/25 bg-abyssal-navy/80 backdrop-blur-xl p-1.5 shadow-[0_24px_50px_rgba(5,8,22,0.6)] animate-float-slow">
              <img
                src={assetUrl('/assets/sample_photos/tokyo-skyline.jpg')}
                alt="Lofoten & twilight skyline"
                className="w-full h-32 object-cover rounded-sm"
              />
              <div className="px-2 py-1 bg-abyssal-navy rounded-b-sm flex items-center justify-between">
                <span className="font-label text-label-sm text-white">Lofoten</span>
                <span className="font-mono text-mono-md text-aurora-cyan tabular-nums">64p</span>
              </div>
            </div>

            {/* Hero Frosted Content Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="relative z-10 max-w-2xl m-gutter-md sm:m-gutter-xl p-gutter-lg sm:p-gutter-xl rounded-xl bg-abyssal-navy/60 backdrop-blur-2xl border border-white/20 flex flex-col gap-gutter-lg"
            >
              <div className="inline-flex items-center gap-gutter-sm self-start px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20">
                <span className="w-2 h-2 rounded-full bg-aurora-cyan" />
                <span className="font-label text-label-sm text-white">AI-Powered Travel Keepsakes</span>
              </div>

              <h1 className="font-headline text-4xl sm:text-display-lg text-white leading-tight">
                Turn Your Travel Memories Into Beautiful Coffee Table Books
              </h1>

              <p className="font-body text-body-lg text-slate-200 max-w-prose">
                Upload your vacation photos and let AI transform them into stunning premium photo books delivered to your doorstep.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <Link
                  href="/create"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-gradient-to-r from-royal-blue to-electric-purple text-white shadow-[0_16px_40px_rgba(37,99,235,0.4)] hover:-translate-y-0.5 transition-transform duration-state-change"
                >
                  <Sparkles className="h-4 w-4" />
                  <span className="font-label text-label-lg">Create My Book</span>
                </Link>

                <Link
                  href="/preview/demo-book-kyoto"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white hover:bg-white/20 hover:-translate-y-0.5 transition-transform duration-state-change"
                >
                  <Play className="h-4 w-4 text-aurora-cyan" />
                  <span className="font-label text-label-lg">View Demo</span>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* AI DEMO SECTION */}
        <section id="ai-workflow" className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-xl py-section">
          <div className="flex flex-col gap-gutter-md mb-gutter-xl max-w-2xl">
            <h2 className="font-headline text-3xl sm:text-display-md text-slate-900 dark:text-dark-on-surface">
              From Camera Roll to Linen Hardcover in Minutes
            </h2>
            <p className="font-body text-body-lg text-slate-600 dark:text-dark-on-surface-variant">
              Our local editorial AI curates your sharpest shots, composes magazine-grade spreads, and writes atmospheric captions automatically.
            </p>
          </div>

          <div className="glass-panel rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-xl">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-gutter-md items-center">
              {PIPELINE_STEPS.map((st) => {
                const Icon = st.icon;
                return (
                  <div
                    key={st.label}
                    className={`rounded-lg p-gutter-md flex flex-col items-center text-center gap-gutter-xs border ${
                      st.highlight
                        ? 'bg-gradient-to-br from-royal-blue/30 to-electric-purple/30 border-royal-blue/60 shadow-[0_0_24px_rgba(37,99,235,0.3)]'
                        : 'bg-slate-100/80 dark:bg-white/10 border-slate-200 dark:border-white/20'
                    }`}
                  >
                    <Icon className={`h-6 w-6 ${st.highlight ? 'text-royal-blue dark:text-white' : st.color}`} />
                    <span className="font-label text-label-sm text-slate-900 dark:text-dark-on-surface">
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center pt-gutter-md border-t border-slate-200 dark:border-white/15">
              <div className="lg:col-span-7 rounded-lg overflow-hidden border border-slate-200 dark:border-white/20">
                <img
                  src={assetUrl('/assets/sample_photos/arashiyama-river.jpg')}
                  alt="Open MemoryBook AI hardcover travel photobook"
                  className="w-full h-80 object-cover"
                />
              </div>
              <div className="lg:col-span-5 flex flex-col gap-gutter-md">
                <div className="inline-flex items-center gap-gutter-xs self-start px-3 py-1 rounded-full bg-electric-purple/15 dark:bg-electric-purple/25 border border-electric-purple/40">
                  <Sparkles className="h-3.5 w-3.5 text-electric-purple dark:text-dark-secondary" />
                  <span className="font-label text-label-sm text-electric-purple dark:text-dark-secondary">
                    Live AI Spread Preview
                  </span>
                </div>
                <h3 className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface">
                  Kyoto &amp; Tokyo, Autumn 2026
                </h3>
                <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                  &ldquo;Morning mist drifted across Arashiyama&apos;s bamboo groves as lantern light faded into cedar rooftops.&rdquo; — Curated automatically with duplicate &amp; blur removal.
                </p>
                <div className="flex items-center gap-gutter-lg pt-gutter-xs">
                  <div>
                    <div className="font-mono text-mono-md text-royal-blue dark:text-aurora-cyan tabular-nums">
                      184 → 64
                    </div>
                    <div className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                      Curated Photos
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-mono-md text-slate-900 dark:text-dark-on-surface tabular-nums">
                      300 DPI
                    </div>
                    <div className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                      Print-Ready PDF
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-xl py-section">
          <div className="flex flex-col gap-gutter-md mb-gutter-xl max-w-2xl">
            <h2 className="font-headline text-3xl sm:text-display-md text-slate-900 dark:text-dark-on-surface">
              Crafted Like a Luxury Magazine Studio
            </h2>
            <p className="font-body text-body-lg text-slate-600 dark:text-dark-on-surface-variant">
              Every detail—from duplicate removal to foil-stamped linen covers—is engineered to honor your adventures.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <article
                  key={f.title}
                  className="glass-card h-full rounded-xl p-gutter-lg flex flex-col gap-gutter-md hover:-translate-y-1 transition-transform duration-card-hover"
                >
                  <span className="w-11 h-11 rounded-md bg-gradient-to-br from-royal-blue/25 to-electric-purple/25 border border-white/20 flex items-center justify-center text-royal-blue dark:text-aurora-cyan">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-title text-title-lg text-slate-900 dark:text-dark-on-surface">
                    {f.title}
                  </h3>
                  <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                    {f.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* DESTINATION GALLERY */}
        <section id="destinations" className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-xl py-section">
          <div className="flex flex-wrap items-end justify-between gap-gutter-lg mb-gutter-lg">
            <div className="max-w-xl flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-3xl sm:text-display-md text-slate-900 dark:text-dark-on-surface">
                Signature Destination Editions
              </h2>
              <p className="font-body text-body-lg text-slate-600 dark:text-dark-on-surface-variant">
                Region-inspired typography, paper tones, and cover motifs crafted for the world&apos;s most iconic journeys.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-xs">
              {['Thailand', 'Goa', 'Kerala', 'Leh', 'Santorini', 'Dubai'].map((tag) => (
                <Link
                  key={tag}
                  href={`/templates`}
                  className="px-3 py-1 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/20 font-label text-label-sm text-slate-700 dark:text-dark-on-surface hover:border-royal-blue"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {DESTINATIONS.map((d) => (
              <article
                key={d.id}
                className="group glass-card rounded-xl overflow-hidden flex flex-col"
              >
                <div className={`overflow-hidden h-56 bg-gradient-to-br ${d.gradient}`}>
                  <img
                    src={assetUrl(d.img)}
                    alt={d.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-card-hover"
                  />
                </div>
                <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-md text-royal-blue dark:text-aurora-cyan">
                      {d.edition}
                    </span>
                    <h3 className="font-headline text-headline-md text-slate-900 dark:text-dark-on-surface">
                      {d.name}
                    </h3>
                    <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                      {d.desc}
                    </p>
                  </div>
                  <Link
                    href={`/create?template=${d.id}`}
                    className="self-start inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/20 font-label text-label-lg text-slate-900 dark:text-dark-on-surface hover:bg-slate-200 dark:hover:bg-white/20 transition-colors"
                  >
                    <span>Explore Template</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PRICING SECTION */}
        <section id="pricing" className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-xl py-section">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-gutter-sm mb-gutter-xl">
            <h2 className="font-headline text-3xl sm:text-display-md text-slate-900 dark:text-dark-on-surface">
              Heirloom Editions for Every Journey
            </h2>
            <p className="font-body text-body-lg text-slate-600 dark:text-dark-on-surface-variant">
              Design with local AI and export 300-DPI PDFs for free. Pay only when you print your museum-grade hardcover keepsake.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {PRICING.map((tier) => (
              <article
                key={tier.name}
                className={`rounded-xl backdrop-blur-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg ${
                  tier.featured
                    ? 'bg-gradient-to-b from-royal-blue/25 to-electric-purple/20 border border-royal-blue shadow-[0_24px_60px_rgba(37,99,235,0.28)]'
                    : 'glass-card'
                }`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h3 className="font-title text-title-lg text-slate-900 dark:text-dark-on-surface">
                      {tier.name}
                    </h3>
                    {tier.badge && (
                      <span className="px-3 py-1 rounded-full bg-royal-blue text-white font-label text-label-sm">
                        {tier.badge}
                      </span>
                    )}
                  </div>
                  <div className="font-headline text-headline-lg text-slate-900 dark:text-dark-on-surface tabular-nums">
                    {tier.price}
                  </div>
                  <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                    {tier.desc}
                  </p>
                </div>
                <Link
                  href="/create"
                  className={`w-full py-2.5 rounded-full text-center font-label text-label-lg transition-colors ${
                    tier.featured
                      ? 'bg-royal-blue text-white hover:bg-light-primary'
                      : 'bg-slate-900 text-white dark:bg-white/10 dark:border dark:border-white/20 dark:text-dark-on-surface dark:hover:bg-white/20'
                  }`}
                >
                  {tier.cta}
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section id="stories" className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-xl py-section">
          <h2 className="font-headline text-3xl sm:text-display-md text-slate-900 dark:text-dark-on-surface mb-gutter-xl">
            Loved by Modern Explorers
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {TESTIMONIALS.map((t) => (
              <article
                key={t.name}
                className="glass-card rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-1 text-warning">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="font-body text-body-md text-slate-600 dark:text-dark-on-surface-variant">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-gutter-sm pt-gutter-xs">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-royal-blue to-electric-purple flex items-center justify-center text-white font-label text-label-sm">
                    {t.initials}
                  </div>
                  <div>
                    <div className="font-label text-label-lg text-slate-900 dark:text-dark-on-surface">
                      {t.name}
                    </div>
                    <div className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                      {t.trip}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-white/15 bg-white/70 dark:bg-dark-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-xl py-gutter-xl flex flex-col md:flex-row items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-royal-blue to-electric-purple flex items-center justify-center text-white">
              <PlaneTakeoff className="h-5 w-5" />
            </span>
            <div>
              <div className="font-headline text-headline-md text-slate-900 dark:text-dark-on-surface">
                MemoryBook AI
              </div>
              <div className="font-label text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                Archival Travel Keepsakes
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-lg text-slate-600 dark:text-dark-on-surface-variant">
            <a href="#features" className="font-label text-label-lg hover:text-slate-900 dark:hover:text-dark-on-surface">
              Features
            </a>
            <a href="#destinations" className="font-label text-label-lg hover:text-slate-900 dark:hover:text-dark-on-surface">
              Destinations
            </a>
            <a href="#pricing" className="font-label text-label-lg hover:text-slate-900 dark:hover:text-dark-on-surface">
              Pricing
            </a>
            <Link href="/dashboard" className="font-label text-label-lg hover:text-slate-900 dark:hover:text-dark-on-surface">
              Studio App
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
