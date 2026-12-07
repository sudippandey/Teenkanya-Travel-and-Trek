'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

/** Small pointer-only magnetic movement; touch and reduced-motion users get a static control. */
export function Magnetic({
  children,
  translateX = 7,
  translateY = 7,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
  translateX?: number;
  translateY?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const element = ref.current;
    if (!element || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const move = (event: PointerEvent) => {
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * translateX;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * translateY;
      gsap.to(element, { x, y, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    };
    const reset = () => gsap.to(element, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });

    element.addEventListener('pointermove', move);
    element.addEventListener('pointerleave', reset);
    return () => {
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', reset);
    };
  }, { scope: ref });

  return <span ref={ref} className={`magnetic${className ? ` ${className}` : ''}`}>{children}</span>;
}
