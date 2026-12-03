'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/ui/SmoothScroll';
import { profileData } from '@/data/profile';
import styles from './HeroSection.module.scss';

const HEADLINE_SEGMENTS = [
  { text: 'Designed', outlineDefault: false },
  { text: 'to', outlineDefault: false },
  { text: 'Stand', outlineDefault: true },
  { text: 'Out', outlineDefault: false },
];

export function HeroSection() {
  const { scrollTo } = useSmoothScroll();
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setRevealed(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setRevealed(true);
    }, 120);

    if (!sectionRef.current) {
      return () => window.clearTimeout(timer);
    }

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            delay: 0.05,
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
            delay: 0.25,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, sectionRef);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [reducedMotion]);

  const openContact = () => {
    window.dispatchEvent(new CustomEvent('open-get-in-touch'));
  };

  let runningLetterIdx = 0;

  return (
    <section id="hero" ref={sectionRef} className={styles.hero}>
      <div ref={headlineRef} className={styles.headlineBand} data-no-fluid="true">
        <h1 className={styles.headline} aria-label="Designed to Stand Out">
          {HEADLINE_SEGMENTS.map((segment, segIdx) => (
            <Fragment key={segment.text}>
              <span className={styles.wordGroup} aria-hidden="true">
                {segment.text.split('').map((char, charIdx) => {
                  if (char === ' ') {
                    return (
                      <span key={`${segIdx}-${charIdx}`} className={styles.space}>
                        {' '}
                      </span>
                    );
                  }
                  const delayMs = runningLetterIdx * 36;
                  runningLetterIdx += 1;
                  return (
                    <span
                      key={`${segIdx}-${charIdx}`}
                      style={{ transitionDelay: `${delayMs}ms` }}
                      className={`${styles.letter} ${
                        segment.outlineDefault
                          ? styles.letterOutline
                          : styles.letterSolid
                      } ${revealed ? styles.letterRevealed : ''}`}
                    >
                      {char}
                    </span>
                  );
                })}
              </span>
              {segIdx < HEADLINE_SEGMENTS.length - 1 ? (
                <span className={styles.space} aria-hidden="true">
                  {' '}
                </span>
              ) : null}
            </Fragment>
          ))}
        </h1>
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
