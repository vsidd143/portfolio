'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { servicesPageData } from '@/data/servicesPage';
import { BlurFocusWords, ScrambleText, SplitChars, registerServicesGsap } from './ServicesTextEffects';
import styles from './ServicesHero.module.scss';

export function ServicesHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;
    registerServicesGsap();

    const ctx = gsap.context(() => {
      if (contentRef.current) {
        gsap.to(contentRef.current, {
          y: -48,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      if (orbRef.current) {
        gsap.to(orbRef.current, {
          yPercent: 18,
          rotate: 22,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.65,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToExplorer = () => {
    const el = document.getElementById('services-explorer');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} className={styles.hero}>
      <div className={styles.gridBackdrop} aria-hidden="true" />
      <div ref={orbRef} className={styles.ambientOrb} aria-hidden="true">
        <div className={styles.orbRingOuter} />
        <div className={styles.orbRingInner} />
      </div>

      <div ref={contentRef} className={styles.inner}>
        <div className={styles.metaBar}>
          <ScrambleText text={servicesPageData.hero.eyebrow} className={styles.eyebrow} />
          <span className={styles.indexTag}>{servicesPageData.hero.indexLabel}</span>
        </div>

        <div className={styles.headlineWrap}>
          <SplitChars
            text={servicesPageData.hero.headlineLine1}
            as="h1"
            className={styles.headline}
            immediate
            delay={0.08}
            stagger={0.015}
          />
          <SplitChars
            text={servicesPageData.hero.headlineLine2}
            as="p"
            className={`${styles.headline} ${styles.headlineAccent}`}
            immediate
            delay={0.32}
            stagger={0.016}
          />
        </div>

        <div className={styles.bottomRow}>
          <BlurFocusWords
            text={servicesPageData.hero.description}
            className={styles.description}
            immediate
            delay={0.45}
          />

          <button type="button" className={styles.scrollBtn} onClick={scrollToExplorer}>
            <span>{servicesPageData.hero.scrollLabel}</span>
            <span className={styles.scrollArrow} aria-hidden="true">
              ↓
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
