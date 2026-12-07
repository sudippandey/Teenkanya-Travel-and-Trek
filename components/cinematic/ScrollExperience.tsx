'use client';

import { useEffect } from 'react';

/**
 * Load the smooth-scroll engine after the page's first render so it does not
 * compete with the hero and other above-the-fold resources.
 * Native scrolling remains available while the optional enhancement loads.
 */
export function ScrollExperience() {
  useEffect(() => {
    let disposed = false;
    let lenis: import('lenis').default | undefined;
    let removeScrollListener: (() => void) | undefined;
    let cleanupTicker: (() => void) | undefined;

    const start = async () => {
      try {
        const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([
          import('lenis'),
          import('@/lib/gsap'),
        ]);

        if (disposed) return;

        lenis = new Lenis({
          autoRaf: false,
          anchors: true,
          lerp: 0.085,
          respectReducedMotion: true,
          smoothWheel: true,
          syncTouch: false,
        });

        const tick = (time: number) => lenis?.raf(time * 1000);
        removeScrollListener = lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        cleanupTicker = () => {
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
        };
      } catch {
        // Keep native browser scrolling if the optional enhancement cannot load.
      }
    };

    // Give the initial render and hero resources priority before loading Lenis.
    const timer = window.setTimeout(() => {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        void start();
      }
    }, 900);

    return () => {
      disposed = true;
      window.clearTimeout(timer);

      cleanupTicker?.();
      removeScrollListener?.();
      lenis?.destroy();
    };
  }, []);

  return null;
}
