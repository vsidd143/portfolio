'use client';

import dynamic from 'next/dynamic';

const FluidSimulation = dynamic(() => import('@/components/canvas/FluidSimulation'), {
  ssr: false,
});

export function CanvasLayers() {
  return <FluidSimulation />;
}
