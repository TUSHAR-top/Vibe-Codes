import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Award, CheckCircle2, X } from 'lucide-react';
import { CERTIFICATIONS_DATA, CredentialItem } from '../data/portfolioData';

interface HoverState {
  item: CredentialItem;
  x: number;
  y: number;
  placeBelow: boolean;
  tiltX: number;
  tiltY: number;
}

export function CertificationsSection() {
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [hoverState, setHoverState] = useState<HoverState | null>(null);
  const [selectedItem, setSelectedItem] = useState<CredentialItem | null>(null);

  const markFailed = useCallback((url?: string) => {
    if (!url) return;
    setFailedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  // Pre-probe credential images quietly so hover cards render without flicker
  useEffect(() => {
    const allItems = [
      ...CERTIFICATIONS_DATA.honors,
      ...CERTIFICATIONS_DATA.cloudAndArch,
      ...CERTIFICATIONS_DATA.aiMlSecurity,
    ];
    allItems.forEach((item) => {
      [item.badgeImage, item.certificateImage].forEach((url) => {
        if (!url) return;
        const img = new Image();
        img.onerror = () => markFailed(url);
        img.src = url;
      });
    });
  }, [markFailed]);

  // Escape key closes lightbox
  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem]);

  const hasValidBadge = (item: CredentialItem) =>
    Boolean(item.badgeImage && !failedUrls[item.badgeImage]);

  const hasValidCert = (item: CredentialItem) =>
    Boolean(item.certificateImage && !failedUrls[item.certificateImage]);

  const handleMouseEnterOrMove = (
    e: React.MouseEvent<HTMLElement>,
    item: CredentialItem
  ) => {
    // Only show hover pop-out on fine-pointer desktop devices
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const cardWidth = hasValidBadge(item) && !hasValidCert(item) ? 230 : 300;
    const centerX = rect.left + rect.width / 2;
    const clampedX = Math.max(
      16 + cardWidth / 2,
      Math.min(window.innerWidth - 16 - cardWidth / 2, centerX)
    );
    const placeBelow = rect.top < 250;
    const y = placeBelow ? rect.bottom + 12 : rect.top - 12;

    const relX = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const relY = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;

    setHoverState({
      item,
      x: clampedX,
      y,
      placeBelow,
      tiltX: -relY * 6,
      tiltY: relX * 8,
    });
  };

  const renderHoverCardContent = (item: CredentialItem) => {
    const showBadge = hasValidBadge(item);
    const showCert = hasValidCert(item);

    // Case 1: Both Certificate + Badge exist
    if (showCert && showBadge) {
      return (
        <div className="relative">
          <img
            src={item.certificateImage}
            alt={`${item.title} certificate`}
            onError={() => markFailed(item.certificateImage)}
            className="h-36 w-full rounded-lg border border-black/5 object-cover"
          />
          <div className="absolute -bottom-3 -right-2 rounded-xl border border-white/60 bg-white/85 p-1.5 shadow-md backdrop-blur-md [[data-theme='terminal']_&]:border-[#FFCA00]/30 [[data-theme='terminal']_&]:bg-[#161616]/90">
            <img
              src={item.badgeImage}
              alt={`${item.title} badge`}
              onError={() => markFailed(item.badgeImage)}
              className="h-12 w-12 object-contain drop-shadow-md"
            />
          </div>
        </div>
      );
    }

    // Case 2: Only Badge exists
    if (showBadge) {
      return (
        <div className="relative flex flex-col items-center justify-center py-4">
          <div
            className="pointer-events-none absolute h-24 w-24 rounded-full opacity-35 blur-xl"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          <img
            src={item.badgeImage}
            alt={`${item.title} badge`}
            onError={() => markFailed(item.badgeImage)}
            className="relative h-24 w-24 object-contain drop-shadow-md"
          />
          <div className="mt-2.5 text-center font-display text-xs font-bold leading-snug text-ink">
            {item.title}
          </div>
        </div>
      );
    }

    // Case 3: Only Certificate exists
    if (showCert) {
      return (
        <div>
          <img
            src={item.certificateImage}
            alt={`${item.title} certificate`}
            onError={() => markFailed(item.certificateImage)}
            className="h-36 w-full rounded-lg border border-black/5 object-cover"
          />
          <div className="mt-2 font-display text-xs font-bold leading-snug text-ink">
            {item.title}
          </div>
        </div>
      );
    }

    // Case 4: Neither image uploaded yet — polished glassy credential card
    return (
      <div className="relative overflow-hidden py-1">
        <div
          className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-25 blur-xl"
          style={{ backgroundColor: 'var(--accent)' }}
        />
        <div className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#111111]">
          <CheckCircle2 className="h-3 w-3" />
          <span>Verified Credential</span>
        </div>
        <div className="mt-2.5 font-display text-sm font-bold leading-snug text-ink">
          {item.title}
        </div>
        <div className="mt-1 font-mono text-[10px] text-muted">
          {item.issuer}
          {item.year ? ` · ${item.year}` : ''}
        </div>
      </div>
    );
  };

  const renderCertRow = (cert: CredentialItem) => (
    <li key={cert.title}>
      <button
        type="button"
        onClick={() => setSelectedItem(cert)}
        onMouseEnter={(e) => handleMouseEnterOrMove(e, cert)}
        onMouseMove={(e) => handleMouseEnterOrMove(e, cert)}
        onMouseLeave={() => setHoverState(null)}
        className="group flex w-full items-center justify-between gap-3 rounded-lg px-2 py-3 text-left text-sm transition-colors hover:bg-accent/10"
      >
        <span className="flex min-w-0 items-center gap-2 font-medium text-ink transition-transform duration-200 group-hover:translate-x-1">
          <span
            className="keep-round h-1.5 w-1.5 shrink-0 rounded-full opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          <span className="truncate">{cert.title}</span>
        </span>

        <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted">
          <span className="hidden text-accent-text opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:inline">
            Preview ↗
          </span>
          <span>{cert.issuer}</span>
        </span>
      </button>
    </li>
  );

  return (
    <section id="certs" className="mx-auto max-w-6xl overflow-visible px-4 py-16 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="overflow-visible"
      >
        <div className="flex items-center gap-3">
          <span className="h-0.5 w-6" style={{ backgroundColor: 'var(--accent)' }} />
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
            CREDENTIALS — VERIFIED IN THE CLOUD
          </span>
        </div>

        <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
          <span className="text-ink">21+ certifications</span>
          <span className="text-muted">-plus multiple honors/achievements</span>
        </h2>

        {/* Featured Honors Banner */}
        <div className="blueprint-border mt-8 flex flex-wrap items-center gap-3 overflow-visible rounded-2xl border border-hairline bg-surface p-4 sm:p-5">
          {CERTIFICATIONS_DATA.honors.map((honor) => (
            <button
              key={honor.title}
              type="button"
              onClick={() => setSelectedItem(honor)}
              onMouseEnter={(e) => handleMouseEnterOrMove(e, honor)}
              onMouseMove={(e) => handleMouseEnterOrMove(e, honor)}
              onMouseLeave={() => setHoverState(null)}
              className="blueprint-border group inline-flex items-center gap-2 rounded-full border border-hairline bg-paper px-3.5 py-1.5 font-mono text-xs font-medium text-ink transition-all hover:border-accent hover:bg-accent/10"
            >
              <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                {honor.title.includes('FY26 Q4') ? honor.title : `${honor.title} (${honor.issuer})`}
              </span>
              <span className="hidden text-[10px] text-accent-text opacity-0 transition-opacity group-hover:opacity-100 sm:inline">
                Preview ↗
              </span>
            </button>
          ))}
        </div>

        {/* Two-Column Certifications Grid */}
        <div className="mt-6 grid gap-6 overflow-visible md:grid-cols-2">
          <div className="blueprint-border overflow-visible rounded-2xl border border-hairline bg-surface p-5 sm:p-6">
            <h3 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-text">
              Cloud, Architecture &amp; Others 
            </h3>
            <ul className="divide-y divide-hairline">
              {CERTIFICATIONS_DATA.cloudAndArch.map(renderCertRow)}
            </ul>
          </div>

          <div className="blueprint-border overflow-visible rounded-2xl border border-hairline bg-surface p-5 sm:p-6">
            <h3 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-text">
              AI, ML &amp; Security
            </h3>
            <ul className="divide-y divide-hairline">
              {CERTIFICATIONS_DATA.aiMlSecurity.map(renderCertRow)}
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Floating Glassy Hover Pop-Out Card (Desktop) */}
      <AnimatePresence>
        {hoverState && (
          <motion.div
            key={hoverState.item.title}
            initial={{ opacity: 0, y: hoverState.placeBelow ? -8 : 12, scale: 0.94 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              rotateX: hoverState.tiltX,
              rotateY: hoverState.tiltY,
            }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 340, damping: 26 }}
            style={{
              left: hoverState.x,
              top: hoverState.y,
              transform: `translate(-50%, ${hoverState.placeBelow ? '0%' : '-100%'})`,
              width:
                hasValidBadge(hoverState.item) && !hasValidCert(hoverState.item) ? 230 : 300,
            }}
            className="pointer-events-none fixed z-50 rounded-2xl border border-white/80 bg-white/75 p-3.5 shadow-[0_20px_50px_rgba(17,17,17,0.12)] ring-1 ring-[#FFCA00]/35 backdrop-blur-xl [[data-theme='blueprint']_&]:rounded-none [[data-theme='blueprint']_&]:border-[1.5px] [[data-theme='blueprint']_&]:border-[#111111] [[data-theme='blueprint']_&]:bg-white [[data-theme='blueprint']_&]:ring-0 [[data-theme='blueprint']_&]:shadow-[4px_4px_0px_var(--accent)] [[data-theme='terminal']_&]:border-[#FFCA00]/30 [[data-theme='terminal']_&]:bg-[#121212]/85 [[data-theme='terminal']_&]:ring-0"
          >
            {renderHoverCardContent(hoverState.item)}

            <div className="mt-3 flex items-center justify-between border-t border-hairline/70 pt-2 font-mono text-[10px] uppercase tracking-wider text-muted">
              <span className="truncate">{hoverState.item.issuer}</span>
              <span className="shrink-0 text-accent-text">Click to enlarge</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click-to-Inspect Glassy Lightbox Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="blueprint-border relative w-full max-w-2xl rounded-2xl border border-white/80 bg-white/85 p-6 shadow-2xl ring-1 ring-[#FFCA00]/35 backdrop-blur-xl [[data-theme='blueprint']_&]:border-[1.5px] [[data-theme='blueprint']_&]:border-[#111111] [[data-theme='blueprint']_&]:bg-white [[data-theme='blueprint']_&]:ring-0 [[data-theme='terminal']_&]:border-[#FFCA00]/30 [[data-theme='terminal']_&]:bg-[#141414]/90 [[data-theme='terminal']_&]:ring-0"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close credential preview"
                className="blueprint-border absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-colors hover:border-ink"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pr-10">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#111111]">
                  <Award className="h-3 w-3" />
                  <span>{selectedItem.issuer}</span>
                  {selectedItem.year && <span>· {selectedItem.year}</span>}
                </div>
                <h3 className="mt-2.5 font-display text-xl font-bold text-ink sm:text-2xl">
                  {selectedItem.title}
                </h3>
                {selectedItem.description && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {selectedItem.description}
                  </p>
                )}
              </div>

              {/* Media Display */}
              <div className="mt-5">
                {hasValidCert(selectedItem) || hasValidBadge(selectedItem) ? (
                  <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
                    {hasValidCert(selectedItem) && (
                      <img
                        src={selectedItem.certificateImage}
                        alt={`${selectedItem.title} certificate`}
                        onError={() => markFailed(selectedItem.certificateImage)}
                        className="max-h-[55vh] w-full rounded-xl border border-hairline object-contain bg-paper"
                      />
                    )}
                    {hasValidBadge(selectedItem) && (
                      <div className="flex flex-col items-center justify-center rounded-xl border border-hairline bg-paper/70 p-4">
                        <img
                          src={selectedItem.badgeImage}
                          alt={`${selectedItem.title} badge`}
                          onError={() => markFailed(selectedItem.badgeImage)}
                          className="h-36 w-36 object-contain drop-shadow-md"
                        />
                        <span className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                          Digital Badge
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-hairline bg-paper/75 p-6 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 text-accent-text">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <p className="mt-3 font-mono text-xs text-ink">
                      Verified Credential — {selectedItem.issuer}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-muted">
                      Drop badge/certificate PNGs into{' '}
                      <code className="text-ink">public/credentials/</code> to display media here.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  ESC OR CLICK OUTSIDE TO CLOSE
                </span>

                {selectedItem.verifyUrl && (
                  <a
                    href={selectedItem.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 font-mono text-xs font-semibold text-[#111111] transition-transform hover:scale-[1.02]"
                  >
                    <span>Verify Credential</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
