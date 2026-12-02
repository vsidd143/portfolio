'use client';

import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { aboutPageData } from '@/data/aboutPage';
import { profileData } from '@/data/profile';
import styles from './AboutStatementSection.module.scss';

export function AboutStatementSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const words = section.querySelectorAll<HTMLElement>('[data-statement-word]');
      const introEls = section.querySelectorAll<HTMLElement>('[data-intro-reveal]');

      if (words.length > 0 && statementRef.current) {
        gsap.fromTo(
          words,
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: statementRef.current,
              start: 'top 82%',
              end: 'bottom 45%',
              scrub: 0.65,
            },
          }
        );
      }

      if (introEls.length > 0) {
        gsap.fromTo(
          introEls,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: introEls[0],
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const fullStatement = aboutPageData.statement.words.map((w) => w.text).join(' ');

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        <h2 ref={statementRef} className={styles.statement} aria-label={fullStatement}>
          {aboutPageData.statement.words.map((word, idx) => (
            <span
              key={`${word.text}-${idx}`}
              data-statement-word
              aria-hidden="true"
              className={`${styles.word} ${word.bold ? styles.wordBold : styles.wordLight}`}
            >
              {word.text}
              {idx < aboutPageData.statement.words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h2>

        <div className={styles.introGrid}>
          <div className={styles.introLeft} data-intro-reveal>
            <h3 className={styles.introHeading}>{aboutPageData.statement.introHeading}</h3>
            <div className={styles.metaList}>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Focus</span>
                <span className={styles.metaValue}>{profileData.role}</span>
              </div>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Education</span>
                <span className={styles.metaValue}>
                  {profileData.education.degree} — {profileData.education.year}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.introRight}>
            {aboutPageData.statement.introParagraphs.map((para, idx) => (
              <p key={idx} className={styles.paragraph} data-intro-reveal>
                {para}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
