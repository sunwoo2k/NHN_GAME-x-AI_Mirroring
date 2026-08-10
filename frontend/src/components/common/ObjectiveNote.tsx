import React from 'react';

export const ObjectiveNote: React.FC<{text: string}> = ({ text }) => (
  <div className="absolute top-20 left-1/2 -translate-x-1/2 px-6 py-3 bg-neutral-900/90 backdrop-blur-sm border border-neutral-700/50 rounded-lg shadow-xl z-40 text-center animate-fade-in">
    <p className="text-amber-100/90 text-sm font-medium tracking-wide">
      <span className="text-amber-500 mr-2">▶</span>{text}
    </p>
  </div>
);
