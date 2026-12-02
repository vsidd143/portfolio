'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { profileData } from '@/data/profile';
import styles from './AboutEducationSection.module.scss';

const EDITORIAL_QUOTE =
  'As a self-taught developer, my independent learning background equips me to solve complex problems creatively and efficiently, driving the successful delivery of your project goals.';
const EDITORIAL_QUOTE_WORDS = EDITORIAL_QUOTE.split(' ');

const BIO_TEXT =
  'I’m a passionate front-end developer based in Mumbai with a strong eye for design. Dedicated to crafting seamless user experiences, I specialize in bringing web applications to life using clean, efficient code.';
const BIO_WORDS = BIO_TEXT.split(' ');

export function AboutEducationSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const portraitTileRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);
  const bioRef = useRef<HTMLParagraphElement>(null);
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      // Scrubbed curtain + scale reveal as About rises over the 3D background
      gsap.fromTo(
        frame,
        {
          y: 68,
          scale: 0.93,
          clipPath: 'inset(10% 4% 0% 4% round 22px)',
        },
        {
          y: 0,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0% round 14px)',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 95%',
            end: 'top 22%',
            scrub: 0.75,
          },
        }
      );

      if (portraitTileRef.current) {
        gsap.fromTo(
          portraitTileRef.current,
          { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 16px)',
            duration: 1.05,
            ease: 'power4.inOut',
            scrollTrigger: {
              trigger: portraitTileRef.current,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (portraitImgRef.current) {
        gsap.fromTo(
          portraitImgRef.current,
          { scale: 1.05, yPercent: -2 },
          {
            scale: 1,
            yPercent: 2,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }

      // Word-by-word masked reveals (bio below portrait & centered right-column quote)
      const maskedBlocks: Array<{ container: HTMLParagraphElement | null; selector: string }> = [
        { container: bioRef.current, selector: '[data-bio-word]' },
        { container: quoteRef.current, selector: '[data-quote-word]' },
      ];

      maskedBlocks.forEach(({ container, selector }) => {
        if (!container) return;
        const words = container.querySelectorAll<HTMLElement>(selector);
        if (words.length === 0) return;

        gsap.fromTo(
          words,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.035,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: container,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="about" ref={sectionRef} className={styles.mosaicSection}>
      <div ref={frameRef} className={styles.frame}>
        <div className={styles.topStrip}>
          <div className={styles.headingGroup}>
            <h2 className={styles.editorialGreeting}>
              Hey, My name&apos;s
              <br />
              <strong>{profileData.name}!</strong>
            </h2>
          </div>
        </div>

        {/* Distinct Asymmetric 2-Column Editorial Layout: Portrait + Bio + About Button Left, Centered Quote Right */}
        <div className={styles.grid}>
          {/* Left Column: Full-Bleed Portrait, Bio Lead & About Me Button */}
          <div className={styles.leftCol}>
            <div ref={portraitTileRef} className={styles.portraitTile}>
              <Image
                ref={portraitImgRef}
                src="/images/profile/siddharth-portrait.jpg"
                alt="Siddharth Vishwakarma"
                width={768}
                height={1024}
                sizes="(max-width: 767px) 100vw, 44vw"
                className={styles.portraitTileImg}
              />
              <div className={styles.portraitOverlay}>
                <span className={styles.portraitCaption}>{profileData.name}</span>
              </div>
            </div>

            <div className={styles.bioBlock}>
              <p ref={bioRef} className={styles.intro} aria-label={BIO_TEXT}>
                {BIO_WORDS.map((word, index) => (
                  <span key={`${word}-${index}`} className={styles.quoteWordGroup} aria-hidden="true">
                    <span className={styles.quoteMask}>
                      <span data-bio-word className={styles.quoteWord}>
                        {word}
                      </span>
                    </span>
                    {index < BIO_WORDS.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </p>
              <div className={styles.aboutBtnWrap}>
                <MagneticButton>
                  <Link href="/about" className={styles.aboutBtn}>
                    About Me
                  </Link>
                </MagneticButton>
              </div>
            </div>
          </div>

          {/* Right Column: Centered Editorial Masked Quote */}
          <div className={styles.detailsCol}>
            <blockquote className={styles.editorialQuoteWrap}>
              <p ref={quoteRef} className={styles.editorialQuote} aria-label={EDITORIAL_QUOTE}>
                {EDITORIAL_QUOTE_WORDS.map((word, index) => (
                  <span key={`${word}-${index}`} className={styles.quoteWordGroup} aria-hidden="true">
                    <span className={styles.quoteMask}>
                      <span data-quote-word className={styles.quoteWord}>
                        {word}
                      </span>
                    </span>
                    {index < EDITORIAL_QUOTE_WORDS.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </p>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
