'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { ensureGsapRegistered, gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ScrollContextValue {
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
  setLocked: (locked: boolean) => void;
  getScrollProgress: () => number;
}

const ScrollContext = createContext<ScrollContextValue>({
  scrollTo: () => {},
  setLocked: () => {},
  getScrollProgress: () => 0,
});

export function useSmoothScroll() {
  return useContext(ScrollContext);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapRegistered();

    if (reducedMotion) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 1,
    });

    lenisRef.current = lenis;

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', handleLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onResize = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      gsap.ticker.remove(tick);
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, offset = 0) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset });
        return;
      }

      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }

      const el =
        typeof target === 'string'
          ? (document.querySelector(target) as HTMLElement | null)
          : target;

      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const setLocked = useCallback((locked: boolean) => {
    if (locked) {
      lenisRef.current?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }
  }, []);

  const getScrollProgress = useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return 0;
    return Math.min(1, Math.max(0, window.scrollY / max));
  }, []);

  return (
    <ScrollContext.Provider value={{ scrollTo, setLocked, getScrollProgress }}>
      {children}
    </ScrollContext.Provider>
  );
}
