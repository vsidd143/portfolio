'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface Background3DProps {
  segments: number;
  isMobile: boolean;
  reducedMotion: boolean;
}

interface SphereSpec {
  id: string;
  basePos: [number, number, number];
  radius: number;
  kind: 'violet' | 'chrome-obsidian' | 'matte-obsidian';
  speed: number;
  phase: number;
}

const DESKTOP_SPHERES: SphereSpec[] = [
  { id: 'violet-tl', basePos: [-2.35, 0.95, -0.4], radius: 0.95, kind: 'violet', speed: 0.55, phase: 0.0 },
  { id: 'chrome-cl', basePos: [-0.72, -0.32, 0.45], radius: 0.66, kind: 'chrome-obsidian', speed: 0.72, phase: 1.4 },
  { id: 'matte-cr', basePos: [0.58, 0.34, -0.55], radius: 0.76, kind: 'matte-obsidian', speed: 0.48, phase: 2.7 },
  { id: 'violet-br', basePos: [2.05, -0.82, 0.25], radius: 0.64, kind: 'violet', speed: 0.64, phase: 4.1 },
  { id: 'chrome-tr', basePos: [2.7, 1.15, -1.6], radius: 0.55, kind: 'chrome-obsidian', speed: 0.4, phase: 5.2 },
];

const MOBILE_SPHERES: SphereSpec[] = [
  { id: 'm-violet', basePos: [-0.45, 0.72, 0.1], radius: 0.82, kind: 'violet', speed: 0.55, phase: 0.0 },
  { id: 'm-chrome', basePos: [0.55, -0.68, 0.35], radius: 0.64, kind: 'chrome-obsidian', speed: 0.7, phase: 1.6 },
  { id: 'm-matte', basePos: [0.15, 0.05, -1.1], radius: 0.72, kind: 'matte-obsidian', speed: 0.45, phase: 3.1 },
];

function createStudioEnvMap(gl: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const studioScene = new THREE.Scene();
  studioScene.background = new THREE.Color('#09090d');

  // Overhead softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(2.6), side: THREE.DoubleSide })
  );
  topBox.position.set(-2, 6, 3);
  topBox.lookAt(0, 0, 0);
  studioScene.add(topBox);

  // Violet rim softbox
  const violetBox = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#9f7aea').multiplyScalar(2.2), side: THREE.DoubleSide })
  );
  violetBox.position.set(6, 2, -2);
  violetBox.lookAt(0, 0, 0);
  studioScene.add(violetBox);

  // Subtle cool fill strip
  const coolStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 3),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#d8e2dc').multiplyScalar(1.3), side: THREE.DoubleSide })
  );
  coolStrip.position.set(-6, -2, 2);
  coolStrip.lookAt(0, 0, 0);
  studioScene.add(coolStrip);

  const renderTarget = pmrem.fromScene(studioScene, 0.04);

  // Dispose temporary studio geometry & materials
  topBox.geometry.dispose();
  (topBox.material as THREE.Material).dispose();
  violetBox.geometry.dispose();
  (violetBox.material as THREE.Material).dispose();
  coolStrip.geometry.dispose();
  (coolStrip.material as THREE.Material).dispose();
  pmrem.dispose();

  return renderTarget.texture;
}

export function Background3D({ segments, isMobile, reducedMotion }: Background3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const mouseTarget = useRef(new THREE.Vector2(0, 0));
  const mouseCurrent = useRef(new THREE.Vector2(0, 0));
  const scrollTarget = useRef(0);
  const scrollCurrent = useRef(0);
  const elapsedRef = useRef(0);
  const isHiddenRef = useRef(false);

  const { gl, camera } = useThree();

  const spheres = isMobile ? MOBILE_SPHERES : DESKTOP_SPHERES;

  const envMap = useMemo(() => createStudioEnvMap(gl), [gl]);

  const geometry = useMemo(() => new THREE.SphereGeometry(1, segments, segments), [segments]);

  const materials = useMemo(() => {
    const violet = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#5b21b6'),
      metalness: 0.78,
      roughness: 0.2,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      envMap,
      envMapIntensity: 1.45,
    });

    const chromeObsidian = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#09090b'),
      metalness: 0.92,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMap,
      envMapIntensity: 1.9,
    });

    const matteObsidian = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#141418'),
      metalness: 0.35,
      roughness: 0.55,
      envMap,
      envMapIntensity: 0.9,
    });

    return { violet, 'chrome-obsidian': chromeObsidian, 'matte-obsidian': matteObsidian };
  }, [envMap]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      mouseTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseTarget.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollTarget.current = max > 0 ? window.scrollY / max : 0;
    };

    const onVisibility = () => {
      isHiddenRef.current = document.hidden;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    onScroll();

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      materials.violet.dispose();
      materials['chrome-obsidian'].dispose();
      materials['matte-obsidian'].dispose();
      envMap.dispose();
    };
  }, [geometry, materials, envMap]);

  useFrame((_, delta) => {
    if (isHiddenRef.current || reducedMotion) return;

    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    mouseCurrent.current.lerp(mouseTarget.current, 0.06);
    scrollCurrent.current += (scrollTarget.current - scrollCurrent.current) * 0.06;

    spheres.forEach((spec, idx) => {
      const mesh = meshRefs.current[idx];
      if (!mesh) return;
      const floatY = Math.sin(t * spec.speed + spec.phase) * 0.16;
      const floatX = Math.cos(t * spec.speed * 0.7 + spec.phase) * 0.1;
      const scrollShift = Math.sin(scrollCurrent.current * Math.PI * 2 + spec.phase) * 0.25;

      mesh.position.set(
        spec.basePos[0] + floatX + mouseCurrent.current.x * (0.14 + idx * 0.03),
        spec.basePos[1] + floatY + scrollShift + mouseCurrent.current.y * 0.1,
        spec.basePos[2]
      );
      mesh.rotation.y = t * 0.12 + scrollCurrent.current * 1.1;
    });

    // Smooth scroll-linked camera arc across sections (zero layout impact)
    const scrollAngle = scrollCurrent.current * Math.PI * 1.15;
    const camTargetX = mouseCurrent.current.x * 0.28 + Math.sin(scrollAngle) * 0.45;
    const camTargetY = mouseCurrent.current.y * 0.2 - scrollCurrent.current * 0.25;
    const camTargetZ = 5.2 - Math.sin(scrollCurrent.current * Math.PI) * 0.55;

    camera.position.x += (camTargetX - camera.position.x) * 0.05;
    camera.position.y += (camTargetY - camera.position.y) * 0.05;
    camera.position.z += (camTargetZ - camera.position.z) * 0.05;
    camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.35} color="#dcd6f7" />
      <directionalLight position={[-4, 5, 4]} intensity={2.2} color="#ffffff" />
      <pointLight position={[4, -2, 3]} intensity={14} color="#8b5cf6" distance={14} />
      <pointLight position={[-3, -3, -2]} intensity={8} color="#a78bfa" distance={12} />

      {spheres.map((spec, idx) => (
        <mesh
          key={spec.id}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          position={spec.basePos}
          scale={spec.radius}
          geometry={geometry}
          material={materials[spec.kind]}
        />
      ))}
    </group>
  );
}
