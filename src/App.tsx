/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { GameScene } from './components/ThreeGame.tsx';
import { HUD, Market } from './components/UI.tsx';
import { useGameStore } from './store.ts';

export default function App() {
  const { isGameOver, isWin } = useGameStore();

  return (
    <div className="w-full h-screen bg-[#05070a] overflow-hidden relative font-mono">
      <div className="grid-overlay" />
      <Suspense fallback={<div className="text-[var(--primary-green)] flex items-center justify-center h-full font-black uppercase tracking-widest text-xl animate-pulse">INITIATING TACTICAL INTERFACE...</div>}>
        <Canvas 
          shadows 
          camera={{ position: [0, 10, -15], fov: 45 }}
          className="w-full h-full cursor-none"
        >
          <color attach="background" args={['#0a0a0a']} />
          <fog attach="fog" args={['#0a0a0a', 20, 60]} />
          <GameScene />
        </Canvas>
      </Suspense>

      <HUD />
      <Market />

      {/* Screen Effects - Damage Flash */}
      <div 
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 bg-red-500/10 opacity-0`}
      />
    </div>
  );
}
