import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const current = useRef({ x: -100, y: -100 });
  const rafId = useRef<number>(0);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    const handleMove = (e: MouseEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
      setVisible(true);

      const el = e.target as HTMLElement | null;
      if (!el) return;

      const labelEl = el.closest('[data-cursor-label]') as HTMLElement | null;
      const label = labelEl?.getAttribute('data-cursor-label') || null;
      setCursorLabel(label);

      const interactive = Boolean(
        el.closest('a, button, [role="button"], input, textarea, [data-cursor-interactive]')
      );
      setIsInteractive(interactive || Boolean(label));
    };

    const handleLeave = () => {
      setVisible(false);
    };

    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * 0.2;
      current.current.y += (target.current.y - current.current.y) * 0.2;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.current.x}px, ${target.current.y}px, 0)`;
      }

      rafId.current = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId.current = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      cancelAnimationFrame(rafId.current);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2 transition-[opacity,width,height,border-color,background-color] duration-150 ease-out keep-round ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          width: isInteractive ? 38 : 24,
          height: isInteractive ? 38 : 24,
          marginLeft: isInteractive ? -19 : -12,
          marginTop: isInteractive ? -19 : -12,
          borderRadius: '9999px',
          border: `1.5px solid ${isInteractive ? 'var(--accent)' : 'var(--text-primary)'}`,
          backgroundColor: isInteractive ? 'var(--accent-glow)' : 'transparent',
        }}
      >
        {cursorLabel && (
          <span className="keep-round absolute left-7 top-6 whitespace-nowrap rounded-full bg-[#111111] px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-white shadow-md">
            {cursorLabel}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[9999] h-1.5 w-1.5 rounded-full keep-round transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          marginLeft: -3,
          marginTop: -3,
          backgroundColor: isInteractive ? 'var(--accent)' : 'var(--text-primary)',
        }}
      />
    </>
  );
}
