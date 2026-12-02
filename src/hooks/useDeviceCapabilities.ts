'use client';

import { useEffect, useState } from 'react';

export interface DeviceCapabilities {
  ready: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isTouch: boolean;
  isLowPower: boolean;
  supportsWebGL: boolean;
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>({
    ready: false,
    isMobile: false,
    isTablet: false,
    isTouch: false,
    isLowPower: false,
    supportsWebGL: true,
  });

  useEffect(() => {
    const compute = () => {
      const width = window.innerWidth;
      const isMobile = width < 768;
      const isTablet = width >= 768 && width < 1024;
      const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
      const cores = navigator.hardwareConcurrency ?? 4;
      const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
      const isLowPower = cores <= 2 || deviceMemory <= 2;

      setCaps({
        ready: true,
        isMobile,
        isTablet,
        isTouch,
        isLowPower,
        supportsWebGL: detectWebGL(),
      });
    };

    compute();
    window.addEventListener('resize', compute, { passive: true });
    return () => window.removeEventListener('resize', compute);
  }, []);

  return caps;
}
