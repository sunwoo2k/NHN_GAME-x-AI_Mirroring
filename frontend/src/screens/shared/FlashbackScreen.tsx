import React from 'react';

export const FlashbackScreen: React.FC<{onClose: () => void}> = ({ onClose }) => (
  <div className="absolute inset-0 z-50 bg-white flex flex-col items-center justify-center animate-flash" onClick={onClose}>
    <h1 className="text-6xl md:text-8xl font-serif font-bold text-black opacity-10 tracking-[1em] -ml-[1em] blur-[2px]">MEMORY</h1>
    <p className="absolute bottom-20 text-neutral-500 tracking-widest text-sm animate-pulse">클릭하여 돌아가기</p>
  </div>
);
