'use client';

import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { aboutPageData } from '@/data/aboutPage';
import styles from './AboutHeroSection.module.scss';

export function AboutHeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitFrameRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const fullHeadline = aboutPageData.hero.lines.join(' ');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const chars = section.querySelectorAll<HTMLElement>('[data-hero-char]');
      const metaEls = section.querySelectorAll<HTMLElement>('[data-hero-meta]');

      if (chars.length > 0) {
        gsap.fromTo(
          chars,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.018,
            delay: 0.12,
            ease: 'power4.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      if (metaEls.length > 0) {
        gsap.fromTo(
          metaEls,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            delay: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      if (portraitFrameRef.current) {
        gsap.fromTo(
          portraitFrameRef.current,
          { yPercent: 0 },
          {
            yPercent: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className={styles.hero}>
      {/* Full-area blank portrait placeholder — ready to drop in <Image src="..." fill /> later */}
      <div
        ref={portraitFrameRef}
        className={styles.portraitPlaceholder}
        role="region"
        aria-label={aboutPageData.hero.portraitPlaceholderLabel}
      />

      <div className={styles.inner}>
        <h1 className={styles.headline} aria-label={fullHeadline}>
          {aboutPageData.hero.lines.map((line, lineIdx) => (
            <span key={lineIdx} className={styles.line} aria-hidden="true">
              {line.split(' ').map((word, wordIdx, wordsArr) => (
                <span key={`${word}-${wordIdx}`} className={styles.wordWrap}>
                  {Array.from(word).map((char, charIdx) => (
                    <span key={`${char}-${charIdx}`} className={styles.charMask}>
                      <span data-hero-char className={styles.char}>
                        {char}
                      </span>
                    </span>
                  ))}
                  {wordIdx < wordsArr.length - 1 ? '\u00A0' : ''}
                </span>
              ))}
            </span>
          ))}
        </h1>
      </div>
    </section>
  );
}
