'use client';

import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AnimatedText } from '@/components/ui/AnimatedText';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { aboutPageData } from '@/data/aboutPage';
import styles from './AboutContactCtaSection.module.scss';

export function AboutContactCtaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const items = section.querySelectorAll<HTMLElement>('[data-cta-reveal]');
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleOpenContact = () => {
    window.dispatchEvent(new CustomEvent('open-get-in-touch'));
  };

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        <AnimatedText
          text={aboutPageData.contactCta.heading}
          as="h2"
          className={styles.heading}
          duration={0.9}
          stagger={0.04}
          ease="power4.out"
          triggerStart="top 85%"
          reversible
        />

        <p className={styles.supporting} data-cta-reveal>
          {aboutPageData.contactCta.supporting}
        </p>

        <div className={styles.ctaWrap} data-cta-reveal>
          <MagneticButton>
            <button type="button" className={styles.ctaBtn} onClick={handleOpenContact}>
              {aboutPageData.contactCta.buttonLabel}
              <span aria-hidden="true"> →</span>
            </button>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
