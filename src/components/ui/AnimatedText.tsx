'use client';

import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface AnimatedTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  delay?: number;
  duration?: number;
  stagger?: number;
  ease?: string;
  triggerStart?: string;
  immediate?: boolean;
  reversible?: boolean;
}

export function AnimatedText({
  text,
  as: Tag = 'h2',
  className,
  delay = 0,
  duration = 0.85,
  stagger = 0.045,
  ease = 'power4.out',
  triggerStart = 'top 86%',
  immediate = false,
  reversible = false,
}: AnimatedTextProps) {
  const containerRef = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll<HTMLElement>('[data-word]');
      if (words.length === 0) return;

      gsap.fromTo(
        words,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration,
          stagger,
          delay,
          ease,
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: el,
                start: triggerStart,
                ...(reversible ? { toggleActions: 'play none none reverse' } : { once: true }),
              },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [delay, duration, ease, immediate, reducedMotion, reversible, stagger, triggerStart]);

  const words = text.split(' ');

  return (
    <Tag ref={containerRef} className={className} aria-label={text}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          aria-hidden="true"
          style={{
            display: 'inline-block',
            overflow: 'hidden',
            verticalAlign: 'bottom',
            paddingBottom: '0.14em',
            marginBottom: '-0.14em',
            marginRight: index < words.length - 1 ? '0.26em' : 0,
          }}
        >
          <span data-word style={{ display: 'inline-block' }}>
            {word}
          </span>
        </span>
      ))}
    </Tag>
  );
}
