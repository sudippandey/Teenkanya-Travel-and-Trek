'use client';

import { useGSAP } from '@gsap/react';
import { gsap } from '@/lib/gsap';

/**
 * Keeps the homepage's decorative GSAP effects in a small client island.
 * The page content itself can therefore remain a Server Component.
 */
export function HomeMotionEffects() {
  useGSAP(() => {
    const page = document.querySelector<HTMLElement>('.home-experience');
    const hero = page?.querySelector<HTMLElement>('.home-hero');
    if (!page || !hero) return;

    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const select = (selector: string) => Array.from(hero.querySelectorAll(selector));
      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });

      entrance
        .from(select('.hero-kicker'), { y: 18, autoAlpha: 0, duration: 0.55 })
        .from(select('.hero-content h1'), { y: 34, autoAlpha: 0, duration: 0.8 }, '-=0.3')
        .from(select('.hero-copy'), { y: 22, autoAlpha: 0, duration: 0.65 }, '-=0.4')
        .from(select('.hero-actions'), { y: 18, autoAlpha: 0, duration: 0.6 }, '-=0.35')
        .from(select('.hero-bottomline'), { y: 14, autoAlpha: 0, duration: 0.55 }, '-=0.3');

      return () => entrance.revert();
    });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => media.revert();
    }

    const editorialImage = page.querySelector('.editorial-image img');
    const editorialFrame = page.querySelector('.editorial-image');
    if (editorialImage && editorialFrame) {
      gsap.to(editorialImage, {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: { trigger: editorialFrame, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
      });
    }

    const ctaImage = page.querySelector('.cta-band-image');
    const ctaBand = page.querySelector('.cta-band');
    if (ctaImage && ctaBand) {
      gsap.to(ctaImage, {
        yPercent: 8,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: { trigger: ctaBand, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
      });
    }

    const gallery = page.querySelector('.gallery-grid');
    const galleryItems = gallery ? Array.from(gallery.querySelectorAll('.gallery-item')) : [];
    if (gallery && galleryItems.length) {
      gsap.fromTo(galleryItems, { clipPath: 'inset(0 0 10% 0)' }, {
        clipPath: 'inset(0 0 0% 0)',
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: gallery, start: 'top 82%', once: true },
      });
    }

    const principleGrid = page.querySelector('.principles-grid');
    const principles = principleGrid ? Array.from(principleGrid.querySelectorAll('.principle-item')) : [];
    if (principleGrid && principles.length) {
      gsap.from(principles, {
        y: 22,
        duration: 0.75,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: { trigger: principleGrid, start: 'top 82%', once: true },
      });
      gsap.from(principleGrid.querySelectorAll('.principle-item > svg'), {
        scale: 0.65,
        rotation: -12,
        duration: 0.7,
        stagger: 0.14,
        ease: 'back.out(1.5)',
        scrollTrigger: { trigger: principleGrid, start: 'top 82%', once: true },
      });
    }

    return () => media.revert();
  });

  return null;
}
