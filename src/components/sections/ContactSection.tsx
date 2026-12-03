'use client';

import { useEffect, useState } from 'react';
import { AnimatedText } from '@/components/ui/AnimatedText';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { profileData } from '@/data/profile';
import { type ContactFieldErrors, validateContactInput } from '@/lib/validation';
import type { ContactApiResponse } from '@/types';
import styles from './ContactSection.module.scss';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState(''); // Honeypot
  const [token, setToken] = useState('');

  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<SubmitState>('idle');
  const [serverMessage, setServerMessage] = useState('');

  useEffect(() => {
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
  }, []);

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
    <section id="contact" className={styles.section}>
      <div className={styles.inner}>
        <div>
          <span className={styles.eyebrow}>11 / Contact</span>
          <AnimatedText text="Let's Build Together" as="h2" className={styles.title} />

          <div className={styles.infoStack}>
            <div>
              <span className={styles.eyebrow}>Direct Email</span>
              <div style={{ marginTop: '0.45rem' }}>
                {profileData.contactEmail.isPlaceholder ? (
                  <span className="placeholder-tag">{profileData.contactEmail.value}</span>
                ) : (
                  <a href={`mailto:${profileData.contactEmail.value}`} className={styles.socialLink}>
                    {profileData.contactEmail.value}
                  </a>
                )}
              </div>
            </div>

            <div>
              <span className={styles.eyebrow}>Social Profiles</span>
              <div className={styles.socials} style={{ marginTop: '0.55rem' }}>
                {profileData.socials.map((social) =>
                  social.isPlaceholder ? (
                    <span key={social.id} className="placeholder-tag">
                      {social.label}: [PLACEHOLDER]
                    </span>
                  ) : (
                    <MagneticButton key={social.id}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.socialLink}
                      >
                        {social.label} ↗
                      </a>
                    </MagneticButton>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {/* Honeypot field for spam bots */}
          <div className={styles.honeypot} aria-hidden="true">
            <label htmlFor="contact-company">Company</label>
            <input
              id="contact-company"
              name="company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="contact-name" className={styles.label}>
              Name *
            </label>
            <input
              id="contact-name"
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
            <label htmlFor="contact-email" className={styles.label}>
              Email *
            </label>
            <input
              id="contact-email"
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

          <div className={styles.field}>
            <label htmlFor="contact-subject" className={styles.label}>
              Subject (Optional)
            </label>
            <input
              id="contact-subject"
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
            <label htmlFor="contact-message" className={styles.label}>
              Message *
            </label>
            <textarea
              id="contact-message"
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
              href="https://wa.me/919004877469"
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
    </section>
  );
}
