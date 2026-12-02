'use client';

import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Background3D } from './Background3D';
import { useDeviceCapabilities } from '@/hooks/useDeviceCapabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export default function Scene() {
  const caps = useDeviceCapabilities();
  const reducedMotion = useReducedMotion();

  if (!caps.ready) {
    return null;
  }

  // Deep studio fallback if WebGL is unavailable
  if (!caps.supportsWebGL) {
    return (
      <div
        className="layer-canvas-bg"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 24% 25%, rgba(124, 58, 237, 0.35) 0%, #0d0d11 65%)',
        }}
      />
    );
  }

  const dpr: [number, number] = caps.isMobile || caps.isLowPower ? [1, 1] : [1, 2];
  const segments = caps.isMobile || caps.isLowPower ? 28 : caps.isTablet ? 36 : 48;

  return (
    <div
      className="layer-canvas-bg"
      aria-hidden="true"
      style={{
        background:
          'linear-gradient(125deg, #16161b 0%, #09090c 48%, #1a1424 100%)',
      }}
    >
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{
          antialias: !caps.isMobile,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
          powerPreference: caps.isLowPower ? 'low-power' : 'high-performance',
        }}
        frameloop={reducedMotion ? 'demand' : 'always'}
      >
        <Background3D
          segments={segments}
          isMobile={caps.isMobile}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
