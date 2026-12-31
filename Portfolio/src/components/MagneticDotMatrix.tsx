import { useEffect, useRef } from 'react';

interface Dot {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function MagneticDotMatrix() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = 12;
    const rows = 10;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 360;
    const height = 270;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const padX = 28;
    const padY = 24;
    const stepX = (width - padX * 2) / (cols - 1);
    const stepY = (height - padY * 2) / (rows - 1);

    const dots: Dot[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ox = padX + c * stepX;
        const oy = padY + r * stepY;
        dots.push({ ox, oy, x: ox, y: oy, vx: 0, vy: 0 });
      }
    }

    const pointer = { x: -999, y: -999, active: false };
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const scaleY = height / rect.height;
      pointer.x = (e.clientX - rect.left) * scaleX;
      pointer.y = (e.clientY - rect.top) * scaleY;
      pointer.active = true;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const styles = getComputedStyle(document.documentElement);
      const accentColor = styles.getPropertyValue('--accent').trim() || '#FFCA00';
      const mutedColor = styles.getPropertyValue('--dot-color').trim() || '#DFDAD0';
      const secondaryInk = styles.getPropertyValue('--text-secondary').trim() || '#6E6A63';

      const influenceRadius = 92;

      for (const dot of dots) {
        const dx = dot.ox - pointer.x;
        const dy = dot.oy - pointer.y;
        const dist = Math.hypot(dx, dy);

        let targetX = dot.ox;
        let targetY = dot.oy;
        let energy = 0;

        if (pointer.active && dist < influenceRadius && dist > 0.001) {
          const force = (1 - dist / influenceRadius) * 16;
          targetX = dot.ox + (dx / dist) * force;
          targetY = dot.oy + (dy / dist) * force;
          energy = 1 - dist / influenceRadius;
        }

        dot.vx += (targetX - dot.x) * 0.18;
        dot.vy += (targetY - dot.y) * 0.18;
        dot.vx *= 0.72;
        dot.vy *= 0.72;
        dot.x += dot.vx;
        dot.y += dot.vy;

        const radius = 2.4 + energy * 3.8;

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);

        if (energy > 0.15) {
          ctx.fillStyle = accentColor;
          ctx.globalAlpha = 0.45 + energy * 0.55;
        } else {
          ctx.fillStyle = secondaryInk || mutedColor;
          ctx.globalAlpha = 0.35;
        }
        ctx.fill();
      }

      // Circular cursor reticle
      if (pointer.active) {
        ctx.globalAlpha = 0.65;
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div className="blueprint-border relative overflow-hidden rounded-2xl border border-hairline bg-surface/80 p-3 shadow-sm">
      <div className="mb-1.5 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>FIELD // 12×10 MATRIX</span>
        <span>MAGNETIC</span>
      </div>
      <canvas
        ref={canvasRef}
        className="h-[220px] w-full max-w-[360px] cursor-crosshair sm:h-[250px]"
        aria-label="Interactive magnetic dot-matrix field"
      />
    </div>
  );
}
