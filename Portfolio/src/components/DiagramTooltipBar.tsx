import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

interface DiagramTooltipBarProps {
  hoveredNode: { label: string; tooltip: string } | null;
}

const DEFAULT_HINT =
  'Hover or tap any node to inspect its role · Use flow pills above to isolate a pipeline.';

export function DiagramTooltipBar({ hoveredNode }: DiagramTooltipBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const inView = useInView(barRef, { once: true, amount: 0.25 });
  const shouldReduceMotion = useReducedMotion();

  const fullText = hoveredNode
    ? `${hoveredNode.label}: ${hoveredNode.tooltip}`
    : DEFAULT_HINT;

  const [charCount, setCharCount] = useState(shouldReduceMotion ? fullText.length : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setCharCount(fullText.length);
      return;
    }

    setCharCount(0);
  }, [fullText, shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    if (!inView && !hoveredNode) return;
    if (charCount >= fullText.length) return;

    const speed = hoveredNode ? 14 : 24;
    const id = window.setTimeout(() => {
      setCharCount((prev) => prev + 1);
    }, speed);

    return () => window.clearTimeout(id);
  }, [charCount, fullText, hoveredNode, inView, shouldReduceMotion]);

  const visibleText = fullText.slice(0, charCount);
  const labelPrefix = hoveredNode ? `${hoveredNode.label}:` : '';

  return (
    <div
      ref={barRef}
      className="mt-2 flex min-h-[38px] items-center rounded-lg border border-hairline bg-[#2C2A26] px-3.5 py-2 font-mono text-xs text-[#F7F5F0]"
    >
      {hoveredNode ? (
        <span className="leading-relaxed">
          <strong style={{ color: 'var(--accent)' }}>
            {visibleText.slice(0, labelPrefix.length)}
          </strong>
          <span>{visibleText.slice(labelPrefix.length)}</span>
        </span>
      ) : (
        <span className="leading-relaxed text-[#D6D1C7]">{visibleText}</span>
      )}
      {!shouldReduceMotion && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          className="ml-1 inline-block h-[1.05em] w-[2px] shrink-0 align-middle"
          style={{ backgroundColor: 'var(--accent)' }}
        />
      )}
    </div>
  );
}
