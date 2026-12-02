'use client';

import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/ui/SmoothScroll';
import { profileData } from '@/data/profile';
import styles from './HeroSection.module.scss';

declare global {
  interface Window {
    initHeroParticles?: (container: HTMLElement) => { destroy: () => void };
  }
}

export function HeroSection() {
  const { scrollTo } = useSmoothScroll();
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const particleContainerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            delay: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      if (particleContainerRef.current) {
        gsap.fromTo(
          particleContainerRef.current,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            delay: 0.18,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      if (footerRef.current) {
        gsap.fromTo(
          footerRef.current,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            delay: 0.34,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    const container = particleContainerRef.current;
    if (!container) return;

    let cancelled = false;
    let instance: { destroy: () => void } | null = null;
    let addedScript: HTMLScriptElement | null = null;

    const mountParticles = () => {
      if (cancelled || !window.initHeroParticles) return;
      instance = window.initHeroParticles(container);
    };

    if (window.initHeroParticles) {
      mountParticles();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-hero-particles="true"]'
      );
      if (existing) {
        existing.addEventListener('load', mountParticles, { once: true });
      } else {
        const script = document.createElement('script');
        script.src = '/js/hero-particles.js';
        script.async = true;
        script.dataset.heroParticles = 'true';
        script.addEventListener('load', mountParticles, { once: true });
        document.body.appendChild(script);
        addedScript = script;
      }
    }

    return () => {
      cancelled = true;
      if (addedScript) {
        addedScript.removeEventListener('load', mountParticles);
      }
      instance?.destroy();
    };
  }, []);

  const openContact = () => {
    window.dispatchEvent(new CustomEvent('open-get-in-touch'));
  };

  return (
    <section id="hero" ref={sectionRef} className={styles.hero}>
      <div ref={headlineRef} className={styles.headlineBand}>
        <h1 className={styles.headline}>
          Designed to <span className={styles.headlineOutline}>Stand</span> Out
        </h1>
      </div>

      <div
        ref={particleContainerRef}
        data-hero-panel
        className={styles.particleStage}
        aria-label="Interactive 3D particle morphing showcase"
      >
        <div className={styles.particleOverlay} aria-hidden="true">
          <span className={`${styles.cornerMark} ${styles.cornerTL}`} />
          <span className={`${styles.cornerMark} ${styles.cornerTR}`} />
          <span className={`${styles.cornerMark} ${styles.cornerBL}`} />
          <span className={`${styles.cornerMark} ${styles.cornerBR}`} />

          <div className={styles.particleTopBar}>
            <span className={styles.particleCounter} data-hp-counter>
              01 / 07
            </span>
            <span className={styles.particleLabel} data-hp-label>
              WEBSITES
            </span>
          </div>

          <div className={styles.particleProgressTrack}>
            <div className={styles.particleProgressFill} data-hp-progress />
          </div>
        </div>
      </div>

      <div ref={footerRef} className={styles.footerBand}>
        <div className={styles.metaRow}>
          <p className={styles.lead}>{profileData.tagline}</p>
        </div>

        <div className={styles.bottomBar}>
          <button
            type="button"
            className={styles.scrollCue}
            onClick={() => scrollTo('#about', -16)}
          >
            Scroll to Explore ↓
          </button>

          <button
            type="button"
            className={styles.mobileContactBtn}
            onClick={openContact}
          >
            Get in Touch
          </button>
        </div>
      </div>
    </section>
  );
}
