'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSmoothScroll } from '@/components/ui/SmoothScroll';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { MobileMenu } from './MobileMenu';
import { GetInTouchDrawer } from './GetInTouchDrawer';
import styles from './Header.module.scss';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'about', label: 'About me', href: '/about' },
  { id: 'projects', label: 'Projects', href: '/projects' },
  { id: 'services', label: 'Services', href: '/services' },
  { id: 'ai-videos', label: 'AI ADS Videos', href: '/ai-videos' },
  { id: 'certificates', label: 'Certificates', href: '/certificates' },
];

export function Header() {
  const { scrollTo, setLocked } = useSmoothScroll();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const contactButtonRef = useRef<HTMLButtonElement>(null);

  const navigateTarget = useCallback(
    (href: string) => {
      if (href.startsWith('/')) {
        router.push(href);
        return;
      }
      if (href === '#contact' || pathname === '/') {
        scrollTo(href, -16);
        return;
      }
      router.push(href === '#hero' ? '/' : `/${href}`);
    },
    [pathname, router, scrollTo]
  );

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    navigateTarget(href);
  };

  const openMenu = () => {
    setContactOpen(false);
    setMenuOpen(true);
    setLocked(true);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setLocked(false);
    menuButtonRef.current?.focus();
  };

  const openContact = useCallback(() => {
    setMenuOpen(false);
    setContactOpen(true);
    setLocked(true);
  }, [setLocked]);

  useEffect(() => {
    const onOpenContact = () => openContact();
    window.addEventListener('open-get-in-touch', onOpenContact);
    return () => window.removeEventListener('open-get-in-touch', onOpenContact);
  }, [openContact]);

  const closeContact = () => {
    setContactOpen(false);
    setLocked(false);
    contactButtonRef.current?.focus();
  };

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <a
            href="#hero"
            className={styles.brand}
            onClick={(e) => handleNavClick(e, '#hero')}
            aria-label="Siddharth Vishwakarma — Back to top"
          >
            Siddharth
          </a>

          <div className={styles.actions}>
            <MagneticButton>
              <button
                ref={contactButtonRef}
                type="button"
                className={styles.contactPill}
                onClick={openContact}
                aria-expanded={contactOpen}
                aria-controls="get-in-touch-drawer"
              >
                Get in Touch
              </button>
            </MagneticButton>

            <MagneticButton>
              <button
                ref={menuButtonRef}
                type="button"
                className={styles.menuButton}
                onClick={openMenu}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation-overlay"
                aria-label="Open navigation menu"
              >
                <span className={styles.menuLabel}>Menu</span>
                <span className={styles.hamburgerIcon} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </button>
            </MagneticButton>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={menuOpen}
        onClose={closeMenu}
        onNavigate={(href) => {
          setMenuOpen(false);
          setLocked(false);
          navigateTarget(href);
        }}
      />

      <GetInTouchDrawer isOpen={contactOpen} onClose={closeContact} />
    </>
  );
}
