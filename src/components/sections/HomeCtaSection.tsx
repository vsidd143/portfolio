'use client';

import { Fragment, useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './HomeCtaSection.module.scss';

const HEADING_LINES = [
  'Ready to build',
  'something remarkable',
  'together?',
];

const SUPPORTING_TEXT =
  'Let’s turn bold ideas into fast, interactive digital experiences.';

export function HomeCtaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const headingWords = section.querySelectorAll<HTMLElement>('[data-home-cta-word]');
      const subWords = section.querySelectorAll<HTMLElement>('[data-home-cta-subword]');
      const ctaWrap = section.querySelector<HTMLElement>('[data-home-cta-button]');

      if (!headingWords.length) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      });

      tl.fromTo(
        headingWords,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.065,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );

      if (subWords.length) {
        tl.fromTo(
          subWords,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.032,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.35'
        );
      }

      if (ctaWrap) {
        tl.fromTo(
          ctaWrap,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.25'
        );
      }
    }, sectionRef);

    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  const handleGetInTouch = () => {
    window.dispatchEvent(new CustomEvent('open-get-in-touch'));
  };

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="home-cta-heading"
    >
      <div className={styles.inner}>
        <h2
          id="home-cta-heading"
          className={styles.heading}
          aria-label={HEADING_LINES.join(' ')}
        >
          {HEADING_LINES.map((line, lineIdx) => {
            const words = line.split(' ');
            return (
              <span key={lineIdx} className={styles.line} aria-hidden="true">
                {words.map((word, wordIdx) => (
                  <Fragment key={`${lineIdx}-${wordIdx}`}>
                    <span className={styles.word} data-home-cta-word>
                      {word}
                    </span>
                    {wordIdx < words.length - 1 ? ' ' : ''}
                  </Fragment>
                ))}
              </span>
            );
          })}
        </h2>

        <p className={styles.supporting} aria-label={SUPPORTING_TEXT}>
          {SUPPORTING_TEXT.split(' ').map((word, idx, arr) => (
            <Fragment key={idx}>
              <span className={styles.subword} data-home-cta-subword aria-hidden="true">
                {word}
              </span>
              {idx < arr.length - 1 ? ' ' : ''}
            </Fragment>
          ))}
        </p>

        <div className={styles.ctaWrap} data-home-cta-button>
          <button
            type="button"
            onClick={handleGetInTouch}
            className={styles.ctaButton}
          >
            <span>Start a conversation</span>
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
