'use client';

import { Fragment, useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/ui/SmoothScroll';
import styles from './AiVideosCtaSection.module.scss';

const HEADING_LINES = [
  'Have an idea?',
  "Let's turn it into",
  'something extraordinary.',
];

const SUPPORTING_TEXT =
  "From AI-powered visuals to cinematic brand films. Let's create something people remember.";

export function AiVideosCtaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const headingWords = section.querySelectorAll<HTMLElement>('[data-cta-word]');
      const subWords = section.querySelectorAll<HTMLElement>('[data-cta-subword]');
      const ctaWrap = section.querySelector<HTMLElement>('[data-cta-button]');

      if (!headingWords.length) return;

      gsap.set(headingWords, { opacity: 0.14 });
      if (subWords.length) {
        gsap.set(subWords, { opacity: 0.12 });
      }
      if (ctaWrap) {
        gsap.set(ctaWrap, { opacity: 0.3, y: 12 });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          end: 'center 42%',
          scrub: 0.75,
        },
      });

      tl.to(headingWords, {
        opacity: 1,
        stagger: 0.08,
        duration: 0.6,
        ease: 'none',
      });

      if (subWords.length) {
        tl.to(
          subWords,
          {
            opacity: 0.76,
            stagger: 0.045,
            duration: 0.45,
            ease: 'none',
          },
          '-=0.35'
        );
      }

      if (ctaWrap) {
        tl.to(
          ctaWrap,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'none',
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

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollTo('#contact', -16);
  };

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="ai-videos-cta-heading"
    >
      <div className={styles.inner}>
        <h2
          id="ai-videos-cta-heading"
          className={styles.heading}
          aria-label={HEADING_LINES.join(' ')}
        >
          {HEADING_LINES.map((line, lineIdx) => {
            const words = line.split(' ');
            return (
              <span key={lineIdx} className={styles.line} aria-hidden="true">
                {words.map((word, wordIdx) => (
                  <Fragment key={`${lineIdx}-${wordIdx}`}>
                    <span className={styles.word} data-cta-word>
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
              <span className={styles.subword} data-cta-subword aria-hidden="true">
                {word}
              </span>
              {idx < arr.length - 1 ? ' ' : ''}
            </Fragment>
          ))}
        </p>

        <div className={styles.ctaWrap} data-cta-button>
          <a
            href="#contact"
            onClick={handleCtaClick}
            className={styles.ctaButton}
          >
            <span>LET&apos;S CREATE TOGETHER</span>
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
