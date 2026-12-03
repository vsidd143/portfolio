'use client';

import { useEffect, useRef } from 'react';
import { FluidSolver } from '@/lib/fluid/FluidSolver';
import { useDeviceCapabilities } from '@/hooks/useDeviceCapabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export default function FluidSimulation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const caps = useDeviceCapabilities();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!caps.ready || !caps.supportsWebGL || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const scale = caps.isMobile || caps.isLowPower ? 0.75 : dpr;
    const resizeCanvas = () => {
      canvas.width = Math.max(1, Math.floor(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * scale));
    };
    resizeCanvas();

    let solver: FluidSolver | null = null;
    try {
      solver = new FluidSolver(canvas, {
        simScale: caps.isMobile || caps.isLowPower ? 0.3 : 0.45,
        dyeScale: caps.isMobile || caps.isLowPower ? 0.65 : 1.0,
        pressureIterations: caps.isMobile || caps.isLowPower ? 10 : 20,
        velocityDissipation: 0.95,
        dyeDissipation: 1.65,
        splatRadius: caps.isMobile ? 0.0016 : 0.0011,
      });
    } catch {
      return;
    }

    let lastX = 0.5;
    let lastY = 0.5;
    let hasMoved = false;
    let lastTime = performance.now();
    let rafId = 0;

    const injectAt = (clientX: number, clientY: number) => {
      if (!solver) return;
      const x = clientX / Math.max(1, window.innerWidth);
      const y = 1 - clientY / Math.max(1, window.innerHeight);

      if (!hasMoved) {
        lastX = x;
        lastY = y;
        hasMoved = true;
        return;
      }

      const deltaX = x - lastX;
      const deltaY = y - lastY;
      const dist = Math.hypot(deltaX, deltaY);
      const rawDx = deltaX * 3200;
      const rawDy = deltaY * 3200;
      const dx = Math.max(-4200, Math.min(4200, rawDx));
      const dy = Math.max(-4200, Math.min(4200, rawDy));

      if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) {
        lastX = x;
        lastY = y;
        return;
      }

      // Sub-step long pointer jumps so fast cursor sweeps form a subtle continuous ribbon
      const steps = Math.min(8, Math.max(1, Math.ceil(dist / 0.018)));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const ix = lastX + deltaX * t;
        const iy = lastY + deltaY * t;
        solver.splat(ix, iy, dx / steps, dy / steps, [0.36, 0.28, 0.58]);
      }

      lastX = x;
      lastY = y;
    };

    const isFluidBlocked = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest('[data-no-fluid]'));

    const onPointerMove = (e: PointerEvent) => {
      if (isFluidBlocked(e.target)) {
        hasMoved = false;
        canvas.style.opacity = '0';
        return;
      }
      canvas.style.opacity = '0.72';
      injectAt(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isFluidBlocked(e.target)) {
        hasMoved = false;
        canvas.style.opacity = '0';
        return;
      }
      canvas.style.opacity = '0.72';
      const touch = e.touches[0];
      if (touch) {
        injectAt(touch.clientX, touch.clientY);
      }
    };

    const onResize = () => {
      resizeCanvas();
      solver?.initFramebuffers();
    };

    const loop = (now: number) => {
      if (!document.hidden && solver) {
        const dt = Math.min((now - lastTime) / 1000, 0.0166);
        lastTime = now;
        solver.step(dt);
      } else {
        lastTime = now;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onResize);
      solver?.dispose();
      solver = null;
    };
  }, [caps.ready, caps.supportsWebGL, caps.isMobile, caps.isLowPower, reducedMotion]);

  if (!caps.ready || !caps.supportsWebGL || reducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="layer-fluid-overlay"
      style={{ opacity: 0.72, transition: 'opacity 0.22s ease' }}
      aria-hidden="true"
    />
  );
}
