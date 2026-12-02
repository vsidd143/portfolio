'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ShowcaseSceneProps {
  activeIndex: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

function CategoryGeometry({ activeIndex, pointerRef }: ShowcaseSceneProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const targetY = state.clock.elapsedTime * 0.35 + pointerRef.current.x * 0.45;
    const targetX = Math.sin(state.clock.elapsedTime * 0.5) * 0.12 - pointerRef.current.y * 0.35;

    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetY, Math.min(1, delta * 3.5));
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetX, Math.min(1, delta * 3.5));
    group.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.08;
  });

  const chromeMat = <meshStandardMaterial color="#d8dde0" metalness={0.92} roughness={0.16} />;
  const obsidianMat = <meshStandardMaterial color="#1d1e24" metalness={0.75} roughness={0.28} />;
  const wireMat = (
    <meshStandardMaterial color="#9aa3ab" metalness={0.6} roughness={0.35} wireframe />
  );

  return (
    <group ref={groupRef}>
      {activeIndex === 0 && (
        <group>
          <mesh position={[-0.65, 0.15, 0]}>
            <boxGeometry args={[0.55, 1.8, 0.55]} />
            {obsidianMat}
          </mesh>
          <mesh position={[0.1, -0.1, 0.25]}>
            <boxGeometry args={[0.65, 1.3, 0.65]} />
            {chromeMat}
          </mesh>
          <mesh position={[0.75, 0.28, -0.2]}>
            <boxGeometry args={[0.45, 1.5, 0.45]} />
            {obsidianMat}
          </mesh>
        </group>
      )}

      {activeIndex === 1 && (
        <group>
          <mesh position={[0, 0.15, 0]}>
            <octahedronGeometry args={[0.92, 0]} />
            {chromeMat}
          </mesh>
          <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
            <torusGeometry args={[1.35, 0.05, 16, 64]} />
            {obsidianMat}
          </mesh>
        </group>
      )}

      {activeIndex === 2 && (
        <group>
          <mesh>
            <torusKnotGeometry args={[0.78, 0.22, 128, 24]} />
            {chromeMat}
          </mesh>
          <mesh rotation={[0.4, 0.5, 0]}>
            <torusGeometry args={[1.45, 0.025, 12, 64]} />
            {wireMat}
          </mesh>
        </group>
      )}

      {activeIndex === 3 && (
        <group>
          <mesh>
            <icosahedronGeometry args={[0.95, 1]} />
            {wireMat}
          </mesh>
          <mesh>
            <icosahedronGeometry args={[0.55, 0]} />
            {chromeMat}
          </mesh>
        </group>
      )}

      {activeIndex === 4 && (
        <group>
          <mesh>
            <sphereGeometry args={[0.42, 32, 32]} />
            {chromeMat}
          </mesh>
          <mesh rotation={[0.6, 0.2, 0]}>
            <torusGeometry args={[0.85, 0.055, 20, 64]} />
            {obsidianMat}
          </mesh>
          <mesh rotation={[-0.6, -0.3, 0.4]}>
            <torusGeometry args={[1.25, 0.045, 20, 64]} />
            {chromeMat}
          </mesh>
        </group>
      )}

      {activeIndex === 5 && (
        <group>
          <mesh>
            <dodecahedronGeometry args={[0.55, 0]} />
            {obsidianMat}
          </mesh>
          {[0, 1, 2].map((idx) => {
            const angle = (idx * Math.PI * 2) / 3;
            return (
              <mesh
                key={idx}
                position={[Math.cos(angle) * 1.15, Math.sin(angle) * 0.55, Math.sin(angle) * 0.85]}
              >
                <sphereGeometry args={[0.24, 24, 24]} />
                {chromeMat}
              </mesh>
            );
          })}
          <mesh rotation={[Math.PI / 2.2, 0.25, 0]}>
            <torusGeometry args={[1.2, 0.03, 12, 64]} />
            {wireMat}
          </mesh>
        </group>
      )}

      {activeIndex === 6 && (
        <group>
          <mesh>
            <octahedronGeometry args={[1.05, 1]} />
            {wireMat}
          </mesh>
          <mesh rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[0.82, 0.82, 0.82]} />
            {chromeMat}
          </mesh>
        </group>
      )}
    </group>
  );
}

class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function StaticGeometricFallback({ activeIndex }: { activeIndex: number }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.08), transparent 68%)',
      }}
      aria-hidden="true"
    >
      <svg width="150" height="150" viewBox="0 0 150 150" fill="none">
        <circle
          cx="75"
          cy="75"
          r={48 + (activeIndex % 3) * 8}
          stroke="rgba(240,244,241,0.28)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <polygon
          points="75,20 125,75 75,130 25,75"
          stroke="rgba(240,244,241,0.55)"
          strokeWidth="1.25"
          transform={`rotate(${activeIndex * 18} 75 75)`}
        />
        <rect
          x="52"
          y="52"
          width="46"
          height="46"
          rx="8"
          stroke="rgba(240,244,241,0.85)"
          strokeWidth="1.25"
          transform={`rotate(${activeIndex * 24} 75 75)`}
        />
      </svg>
    </div>
  );
}

interface ServicesShowcase3DProps {
  activeIndex: number;
  reducedMotion: boolean;
}

export function ServicesShowcase3D({ activeIndex, reducedMotion }: ServicesShowcase3DProps) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const [webGLReady, setWebGLReady] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      setWebGLReady(Boolean(gl));
    } catch {
      setWebGLReady(false);
    }
  }, [reducedMotion]);

  if (reducedMotion || !webGLReady) {
    return <StaticGeometricFallback activeIndex={activeIndex} />;
  }

  return (
    <WebGLErrorBoundary fallback={<StaticGeometricFallback activeIndex={activeIndex} />}>
      <div
        style={{ width: '100%', height: '100%' }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        }}
        onMouseLeave={() => {
          pointerRef.current = { x: 0, y: 0 };
        }}
      >
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 4.1], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.75} />
          <directionalLight position={[4, 5, 4]} intensity={2.1} color="#ffffff" />
          <directionalLight position={[-4, -3, -2]} intensity={0.9} color="#94a3b8" />
          <pointLight position={[0, 2, 3]} intensity={1.2} color="#e2e8f0" />
          <CategoryGeometry activeIndex={activeIndex} pointerRef={pointerRef} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
