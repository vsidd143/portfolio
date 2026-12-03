'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ensureGsapRegistered, gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/ui/SmoothScroll';
import { profileData } from '@/data/profile';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import styles from './Footer.module.scss';

export function Footer() {
  const { scrollTo } = useSmoothScroll();
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const [currentTime, setCurrentTime] = useState<string>('--:--');
  const year = new Date().getFullYear();

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
      );
    };

    updateClock();
    const interval = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl || prefersReducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const revealItems = footerEl.querySelectorAll('[data-footer-reveal]');
      if (!revealItems.length) return;

      gsap.from(revealItems, {
        y: 52,
        opacity: 0,
        clipPath: 'inset(100% 0% 0% 0%)',
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform,opacity,clipPath',
        scrollTrigger: {
          trigger: footerEl,
          start: 'top 88%',
          once: true,
        },
      });
    }, footerRef);

    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [prefersReducedMotion, pathname]);

  const emailValue = profileData.contactEmail.value;
  const emailHref = profileData.contactEmail.isPlaceholder ? '#contact' : `mailto:${emailValue}`;

  return (
    <footer id="contact" ref={footerRef} className={styles.footer}>
      <div className={styles.inner}>
        {/* Top Row: Sitemap, Follow me, Work With Me */}
        <div className={styles.topGrid}>
          <div className={styles.col} data-footer-reveal>
            <h2 className={styles.colHeading}>Sitemap</h2>
            <ul className={styles.linkList}>
              <li>
                <Link
                  href="/"
                  className={styles.navLink}
                  onClick={(e) => {
                    if (pathname === '/') {
                      e.preventDefault();
                      scrollTo(0);
                    }
                  }}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className={styles.navLink}>
                  About me
                </Link>
              </li>
              <li>
                <Link href="/projects" className={styles.navLink}>
                  Projects
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.col} data-footer-reveal>
            <h2 className={styles.colHeading}>Follow me</h2>
            <ul className={styles.linkList}>
              {profileData.socials.map((social) => {
                const isExternal = social.href.startsWith('http');
                return (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      className={styles.navLink}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                    >
                      {social.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={styles.col} data-footer-reveal>
            <h2 className={styles.workHeading}>Work With Me:</h2>
            <a href={emailHref} className={styles.emailLink}>
              {emailValue}
            </a>
            <div>
              <a
                href="https://wa.me/919004877469"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappBtn}
              >
                <WhatsAppIcon size={15} />
                <span>WhatsApp ↗</span>
              </a>
            </div>
          </div>
        </div>

        {/* Middle Row: Location & Time, Availability, Copyright */}
        <div className={styles.metaGrid}>
          <div className={styles.metaBlock} data-footer-reveal>
            <span>{profileData.about.location.value}</span>
            <span className={styles.metaMuted}>Current Time: {currentTime}</span>
          </div>

          <div className={styles.metaBlock} data-footer-reveal>
            <span>Availability</span>
            <span className={styles.metaMuted}>{profileData.about.availability.value}</span>
          </div>

          <div className={`${styles.metaBlock} ${styles.metaRight}`} data-footer-reveal>
            <span>
              © {year} · {profileData.name}
            </span>
            <span className={styles.metaMuted}>All Rights Reserved</span>
          </div>
        </div>

        {/* Bottom Row: Oversized Brand Wordmark & Back-to-Top */}
        <div className={styles.brandRow}>
          <div className={styles.wordmarkWrap}>
            <span className={styles.wordmark} data-footer-reveal>
              {profileData.firstName}
            </span>
          </div>

          <button
            type="button"
            className={styles.backToTop}
            onClick={() => scrollTo(0)}
            aria-label="Scroll back to top"
            data-footer-reveal
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
