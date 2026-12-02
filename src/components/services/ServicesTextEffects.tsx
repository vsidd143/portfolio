'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';

let servicesGsapReady = false;
export function registerServicesGsap(): void {
  if (typeof window === 'undefined' || servicesGsapReady) return;
  gsap.registerPlugin(ScrollTrigger);
  servicesGsapReady = true;
}

interface SplitCharsProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  immediate?: boolean;
  delay?: number;
  stagger?: number;
  duration?: number;
  reversible?: boolean;
}

export function SplitChars({
  text,
  as: Tag = 'h2',
  className,
  immediate = false,
  delay = 0,
  stagger = 0.016,
  duration = 0.8,
  reversible = false,
}: SplitCharsProps) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement & HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;
    registerServicesGsap();

    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll<HTMLElement>('[data-svc-char]');
      if (!chars.length) return;

      gsap.fromTo(
        chars,
        { yPercent: 115, rotateX: -30, opacity: 0 },
        {
          yPercent: 0,
          rotateX: 0,
          opacity: 1,
          duration,
          stagger,
          delay,
          ease: 'power4.out',
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: el,
                start: 'top 86%',
                ...(reversible ? { toggleActions: 'play none none reverse' } : { once: true }),
              },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [delay, duration, immediate, reducedMotion, reversible, stagger]);

  const words = text.split(' ');

  return (
    <Tag ref={ref} className={className} aria-label={text} style={{ perspective: '700px' }}>
      {words.map((word, wIdx) => (
        <span
          key={`${word}-${wIdx}`}
          aria-hidden="true"
          style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
        >
          {Array.from(word).map((ch, cIdx) => (
            <span
              key={`${ch}-${cIdx}`}
              style={{
                display: 'inline-block',
                overflow: 'hidden',
                verticalAlign: 'bottom',
                paddingBottom: '0.14em',
                marginBottom: '-0.14em',
              }}
            >
              <span data-svc-char style={{ display: 'inline-block', transformOrigin: '50% 100%' }}>
                {ch}
              </span>
            </span>
          ))}
          {wIdx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}

interface BlurFocusWordsProps {
  text: string;
  className?: string;
  delay?: number;
  immediate?: boolean;
  reversible?: boolean;
}

export function BlurFocusWords({
  text,
  className,
  delay = 0,
  immediate = false,
  reversible = false,
}: BlurFocusWordsProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;
    registerServicesGsap();

    const isWide = window.matchMedia('(min-width: 768px)').matches;
    const ctx = gsap.context(() => {
      const words = el.querySelectorAll<HTMLElement>('[data-svc-word]');
      if (!words.length) return;

      gsap.fromTo(
        words,
        {
          yPercent: 95,
          opacity: 0,
          filter: isWide ? 'blur(7px)' : 'blur(0px)',
        },
        {
          yPercent: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.75,
          stagger: 0.025,
          delay,
          ease: 'power3.out',
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: el,
                start: 'top 88%',
                ...(reversible ? { toggleActions: 'play none none reverse' } : { once: true }),
              },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [delay, immediate, reducedMotion, reversible]);

  const words = text.split(' ');

  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} aria-hidden="true">
          <span
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
              paddingBottom: '0.16em',
              marginBottom: '-0.16em',
            }}
          >
            <span data-svc-word style={{ display: 'inline-block' }}>
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';

export function ScrambleText({ text, className }: { text: string; className?: string }) {
  const [display, setDisplay] = useState(text);
  const reducedMotion = useReducedMotion();
  const rafRef = useRef<number | null>(null);

  const runScramble = () => {
    if (reducedMotion) return;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);

    let frame = 0;
    const totalFrames = Math.max(18, text.length);

    const tick = () => {
      frame += 1;
      const progress = frame / totalFrames;
      const revealedCount = Math.floor(progress * text.length);

      const next = text
        .split('')
        .map((char, idx) => {
          if (char === ' ' || char === '/') return char;
          if (idx < revealedCount) return char;
          return SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
        })
        .join('');

      setDisplay(next);
      if (frame < totalFrames) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    const timer = window.setTimeout(runScramble, 120);
    return () => {
      window.clearTimeout(timer);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, reducedMotion]);

  return (
    <span className={className} onMouseEnter={runScramble} aria-label={text}>
      {display}
    </span>
  );
}
