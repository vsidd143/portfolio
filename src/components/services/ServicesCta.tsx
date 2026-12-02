'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { servicesPageData } from '@/data/servicesPage';
import { BlurFocusWords, SplitChars, registerServicesGsap } from './ServicesTextEffects';
import styles from './ServicesCta.module.scss';

export function ServicesCta() {
  const sectionRef = useRef<HTMLElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;
    registerServicesGsap();

    const ctx = gsap.context(() => {
      const btn = btnRef.current;
      if (btn) {
        gsap.fromTo(
          btn,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleMagneticMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    gsap.to(btnRef.current, { x: dx, y: dy, duration: 0.3, ease: 'power3.out' });
  };

  const handleMagneticLeave = () => {
    if (!btnRef.current) return;
    gsap.to(btnRef.current, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
  };

  const handleOpenContact = () => {
    window.dispatchEvent(new CustomEvent('open-get-in-touch'));
  };

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.headlines}>
          <SplitChars
            text={servicesPageData.cta.headlineLine1}
            as="h2"
            className={styles.headline}
            reversible
          />
          <SplitChars
            text={servicesPageData.cta.headlineLine2}
            as="p"
            className={`${styles.headline} ${styles.headlineSerif}`}
            delay={0.12}
            reversible
          />
        </div>

        <BlurFocusWords
          text={servicesPageData.cta.supporting}
          className={styles.supporting}
          reversible
        />

        <button
          ref={btnRef}
          type="button"
          className={styles.ctaBtn}
          onMouseMove={handleMagneticMove}
          onMouseLeave={handleMagneticLeave}
          onClick={handleOpenContact}
        >
          <span className={styles.ctaTextWrap}>
            <span>{servicesPageData.cta.buttonLabel}</span>
            <span className={styles.ctaUnderline} aria-hidden="true" />
          </span>
          <span className={styles.ctaArrow} aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </section>
  );
}
