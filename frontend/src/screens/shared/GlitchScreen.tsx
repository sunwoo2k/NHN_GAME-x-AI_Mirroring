import React from 'react';

export const GlitchScreen: React.FC = () => (
  <div className="absolute inset-0 z-50 bg-black flex items-center justify-center overflow-hidden pointer-events-none">
    <div className="text-white text-6xl font-mono font-bold animate-glitch-1 absolute mix-blend-screen text-red-500">SYSTEM ERROR</div>
    <div className="text-white text-6xl font-mono font-bold animate-glitch-2 absolute mix-blend-screen text-blue-500">SYSTEM ERROR</div>
    <div className="text-white text-6xl font-mono font-bold absolute">SYSTEM ERROR</div>
    <div className="w-full h-1 bg-white absolute top-1/3 animate-scanline mix-blend-overlay"></div>
  </div>
);
