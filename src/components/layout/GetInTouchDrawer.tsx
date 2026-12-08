'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { profileData } from '@/data/profile';
import { type ContactFieldErrors, validateContactInput } from '@/lib/validation';
import type { ContactApiResponse } from '@/types';
import styles from './GetInTouchDrawer.module.scss';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

interface GetInTouchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GetInTouchDrawer({ isOpen, onClose }: GetInTouchDrawerProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const hasMountedRef = useRef(false);
  const reducedMotion = useReducedMotion();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState(''); // Honeypot
  const [token, setToken] = useState('');

  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<SubmitState>('idle');
  const [serverMessage, setServerMessage] = useState('');

  // Fetch CSRF / anti-spam token when drawer opens for the first time
  useEffect(() => {
    if (!isOpen || token) return;
    let active = true;
    fetch('/api/contact', { method: 'GET', cache: 'no-store' })
      .then((res) => res.json() as Promise<{ token?: string }>)
      .then((data) => {
        if (active && data.token) {
          setToken(data.token);
        }
      })
      .catch(() => {
        // Handled cleanly on submit if token could not be fetched
      });

    return () => {
      active = false;
    };
  }, [isOpen, token]);

  // Escape key handler
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Top-to-bottom GSAP reveal animation
  useEffect(() => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    if (!panel || !backdrop) return;

    if (reducedMotion) {
      panel.style.clipPath = isOpen ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)';
      panel.style.transform = 'none';
      backdrop.style.opacity = isOpen ? '1' : '0';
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
      const staggerTargets = panel.querySelectorAll('[data-drawer-item]');

      if (isOpen) {
        gsap.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.35, ease: 'power2.out' }
        );

        gsap.fromTo(
          panel,
          { clipPath: 'inset(0% 0% 100% 0%)', y: -28 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            duration: 0.62,
            ease: 'power4.inOut',
            onComplete: () => {
              closeBtnRef.current?.focus();
            },
          }
        );

        if (staggerTargets.length) {
          gsap.fromTo(
            staggerTargets,
            { y: -16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.05,
              delay: 0.2,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      } else {
        gsap.to(backdrop, {
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
        });

        gsap.to(panel, {
          clipPath: 'inset(0% 0% 100% 0%)',
          y: -20,
          duration: 0.45,
          ease: 'power3.inOut',
        });
      }
    }, panelRef);

    return () => ctx.revert();
  }, [isOpen, reducedMotion]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerMessage('');

    const check = validateContactInput({ name, email, subject, message });
    if (!check.valid) {
      setFieldErrors(check.errors);
      setStatus('error');
      setServerMessage('Please fix the highlighted fields.');
      return;
    }

    setFieldErrors({});
    setStatus('submitting');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: check.sanitized.name,
          email: check.sanitized.email,
          subject: check.sanitized.subject,
          message: check.sanitized.message,
          company,
          token,
        }),
      });

      const data = (await res.json()) as ContactApiResponse;

      if (!res.ok || !data.ok) {
        setStatus('error');
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setServerMessage(data.message || 'Unable to send message.');
        return;
      }

      setStatus('success');
      setServerMessage(data.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setServerMessage('Network error while submitting the form. Please try again.');
    }
  };

  return (
    <div
      id="get-in-touch-drawer"
      className={styles.root}
      data-open={isOpen}
      role="dialog"
      aria-modal="true"
      aria-label="Get in Touch Contact Form"
      aria-hidden={!isOpen}
    >
      <div ref={backdropRef} className={styles.backdrop} onClick={onClose} />

      <div
        ref={panelRef}
        className={styles.panel}
        data-lenis-prevent
        onScroll={(e) => {
          const el = e.currentTarget;
          const maxScroll = el.scrollHeight - el.clientHeight;
          if (scrollBarRef.current) {
            const pct = maxScroll > 0 ? Math.min(1, el.scrollTop / maxScroll) : 0;
            scrollBarRef.current.style.transform = `scaleX(${pct})`;
          }
        }}
      >
        <div className={styles.scrollProgressTrack} aria-hidden="true">
          <div ref={scrollBarRef} className={styles.scrollProgressFill} />
        </div>
        <div className={styles.inner}>
          <div className={styles.topBar} data-drawer-item>
            <div>
              <span className={styles.eyebrow}>Get in Touch</span>
              <h2 className={styles.title}>Let&apos;s Build Together</h2>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Close contact form"
            >
              Close ✕
            </button>
          </div>

          <div className={styles.grid}>
            <div className={styles.infoCol} data-drawer-item>
              <div className={styles.infoBlock}>
                <span className={styles.eyebrow}>Direct Email</span>
                {profileData.contactEmail.isPlaceholder ? (
                  <span className={styles.infoValue}>{profileData.contactEmail.value}</span>
                ) : (
                  <a href={`mailto:${profileData.contactEmail.value}`} className={styles.emailLink}>
                    {profileData.contactEmail.value}
                  </a>
                )}
              </div>

              <div className={styles.infoBlock}>
                <span className={styles.eyebrow}>Availability</span>
                <span className={styles.infoValue}>{profileData.about.availability.value}</span>
              </div>
            </div>

            <form className={styles.form} onSubmit={handleSubmit} noValidate data-drawer-item>
              <div className={styles.honeypot} aria-hidden="true">
                <label htmlFor="drawer-company">Company</label>
                <input
                  id="drawer-company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              <div className={styles.rowTwo}>
                <div className={styles.field}>
                  <label htmlFor="drawer-name" className={styles.label}>
                    Name *
                  </label>
                  <input
                    id="drawer-name"
                    name="name"
                    type="text"
                    required
                    className={styles.input}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                  />
                  {fieldErrors.name && (
                    <span className={styles.fieldError} role="alert">
                      {fieldErrors.name}
                    </span>
                  )}
                </div>

                <div className={styles.field}>
                  <label htmlFor="drawer-email" className={styles.label}>
                    Email *
                  </label>
                  <input
                    id="drawer-email"
                    name="email"
                    type="email"
                    required
                    className={styles.input}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.email)}
                  />
                  {fieldErrors.email && (
                    <span className={styles.fieldError} role="alert">
                      {fieldErrors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="drawer-subject" className={styles.label}>
                  Subject (Optional)
                </label>
                <input
                  id="drawer-subject"
                  name="subject"
                  type="text"
                  className={styles.input}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.subject)}
                />
                {fieldErrors.subject && (
                  <span className={styles.fieldError} role="alert">
                    {fieldErrors.subject}
                  </span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="drawer-message" className={styles.label}>
                  Message *
                </label>
                <textarea
                  id="drawer-message"
                  name="message"
                  required
                  className={styles.textarea}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.message)}
                />
                {fieldErrors.message && (
                  <span className={styles.fieldError} role="alert">
                    {fieldErrors.message}
                  </span>
                )}
              </div>

              {status === 'error' && serverMessage && (
                <div className={styles.bannerError} role="alert">
                  {serverMessage}
                </div>
              )}

              {status === 'success' && serverMessage && (
                <div className={styles.bannerSuccess} role="status">
                  {serverMessage}
                </div>
              )}

              <div className={styles.formActions}>
                <MagneticButton>
                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={status === 'submitting'}
                  >
                    {status === 'submitting' ? 'Sending...' : 'Send Message →'}
                  </button>
                </MagneticButton>
                <a
                  href="https://wa.me/918483950260"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.whatsappBtn}
                >
                  <WhatsAppIcon size={15} />
                  <span>Chat on WhatsApp ↗</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
