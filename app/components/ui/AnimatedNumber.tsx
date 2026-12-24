'use client';

import { useEffect, useRef } from 'react';

type Parsed = { prefix: string; suffix: string; value: number; decimals: number; grouped: boolean };

/** Finds the first number in a formatted string such as "$485,000.00" or "99.97%". */
function parse(text: string): Parsed | null {
  const match = text.match(/\d[\d,]*(\.\d+)?/);
  if (!match || match.index === undefined) return null;
  const token = match[0];
  const value = Number(token.replace(/,/g, ''));
  if (!Number.isFinite(value)) return null;
  return {
    prefix: text.slice(0, match.index),
    suffix: text.slice(match.index + token.length),
    value,
    decimals: match[1] ? match[1].length - 1 : 0,
    grouped: token.includes(','),
  };
}

function render(p: Parsed, n: number) {
  const body = n.toLocaleString('en-US', {
    minimumFractionDigits: p.decimals,
    maximumFractionDigits: p.decimals,
    useGrouping: p.grouped,
  });
  return `${p.prefix}${body}${p.suffix}`;
}

type AnimatedNumberProps = {
  /** A number, or an already formatted string; its prefix and suffix are kept. */
  value: number | string;
  duration?: number;
  className?: string;
};

/**
 * Rolls a figure up from zero the first time it scrolls into view, like an
 * adding machine. The final value is what gets server-rendered, so the
 * number is correct with JavaScript off or reduced motion on.
 */
export default function AnimatedNumber({ value, duration = 1300, className = '' }: AnimatedNumberProps) {
  const text = typeof value === 'number' ? value.toLocaleString('en-US') : value;
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const node = el?.firstChild;
    const parsed = parse(text);
    if (!el || !node || node.nodeType !== Node.TEXT_NODE || !parsed || parsed.value === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const setText = (s: string) => {
      node.nodeValue = s;
    };

    const run = () => {
      let start = 0;
      const step = (t: number) => {
        if (!start) start = t;
        const progress = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 4);
        setText(render(parsed, parsed.value * eased));
        if (progress < 1) frame = requestAnimationFrame(step);
        else setText(text);
      };
      frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          run();
        }
      },
      { threshold: 0.25 },
    );

    // Start from zero right away so the final figure never flashes first.
    setText(render(parsed, 0));
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setText(text);
    };
  }, [text, duration]);

  return (
    <span ref={ref} className={`figures ${className}`}>
      {text}
    </span>
  );
}
