'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { NAV_ITEMS } from './Header';
import { profileData } from '@/data/profile';
import styles from './MobileMenu.module.scss';

const FOLLOW_LINKS = [
  { id: 'instagram', label: 'Instagram', href: '#contact' },
  {
    id: 'github',
    label: 'GitHub',
    href: profileData.socials.find((s) => s.id === 'github')?.href ?? '#contact',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: profileData.socials.find((s) => s.id === 'linkedin')?.href ?? '#contact',
  },
  {
    id: 'x',
    label: 'X',
    href: profileData.socials.find((s) => s.id === 'twitter')?.href ?? '#contact',
  },
];

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
}

export function MobileMenu({ isOpen, onClose, onNavigate }: MobileMenuProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const hasMountedRef = useRef(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    if (!panel || !backdrop) return;

    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    const offscreenX = isDesktop ? 100 : -100;
    const linkOffsetX = isDesktop ? 24 : -24;

    if (reducedMotion) {
      gsap.set(backdrop, { autoAlpha: isOpen ? 1 : 0 });
      gsap.set(panel, {
        xPercent: isOpen ? 0 : offscreenX,
        autoAlpha: isOpen ? 1 : 0,
      });
      if (isOpen) {
        closeBtnRef.current?.focus();
      }
      hasMountedRef.current = true;
      return;
    }

    if (!hasMountedRef.current && !isOpen) {
      hasMountedRef.current = true;
      return;
    }
    hasMountedRef.current = true;

    const ctx = gsap.context(() => {
      const links = linkRefs.current.filter((el): el is HTMLAnchorElement => Boolean(el));

      if (isOpen) {
        gsap.fromTo(
          backdrop,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }
        );

        gsap.fromTo(
          panel,
          { x: 0, xPercent: offscreenX, autoAlpha: 1 },
          {
            x: 0,
            xPercent: 0,
            duration: 0.56,
            ease: 'power4.out',
            onComplete: () => {
              closeBtnRef.current?.focus();
            },
          }
        );

        gsap.fromTo(
          links,
          { x: linkOffsetX, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.055,
            delay: 0.14,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      } else {
        gsap.to(backdrop, {
          autoAlpha: 0,
          duration: 0.32,
          ease: 'power2.in',
        });

        gsap.to(panel, {
          x: 0,
          xPercent: offscreenX,
          duration: 0.42,
          ease: 'power3.inOut',
          onComplete: () => {
            gsap.set(panel, { autoAlpha: 0 });
          },
        });
      }
    }, panelRef);

    return () => ctx.revert();
  }, [isOpen, reducedMotion]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <div
      id="mobile-navigation-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      aria-hidden={!isOpen}
      className={`${styles.root} ${isOpen ? styles.open : ''}`}
    >
      <div ref={backdropRef} className={styles.backdrop} onClick={onClose} />

      <nav ref={panelRef} className={styles.panel} aria-label="Main navigation">
        <div className={styles.topBar}>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            tabIndex={isOpen ? 0 : -1}
            aria-label="Close navigation menu"
          >
            Close ✕
          </button>
        </div>

        <ul className={styles.navList}>
          {NAV_ITEMS.map((item, idx) => (
            <li key={item.id}>
              <a
                ref={(el) => {
                  linkRefs.current[idx] = el;
                }}
                href={item.href}
                tabIndex={isOpen ? 0 : -1}
                className={styles.navLink}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.href);
                }}
              >
                <span className={styles.index}>0{idx + 1}</span>
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.followSection}>
          <span className={styles.followHeading}>Follow us</span>
          <ul className={styles.followList}>
            {FOLLOW_LINKS.map((item) => {
              const isExternal = item.href.startsWith('http');
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    tabIndex={isOpen ? 0 : -1}
                    className={styles.followLink}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    onClick={(e) => {
                      if (!isExternal) {
                        e.preventDefault();
                        onNavigate(item.href);
                      }
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </div>
  );
}
