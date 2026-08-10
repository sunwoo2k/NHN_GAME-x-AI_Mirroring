import React from 'react';

export const CharacterPortrait: React.FC<{ name: string, align: 'left' | 'right' }> = ({ name, align }) => (
  <div className={`absolute bottom-48 ${align === 'left' ? 'left-8' : 'right-8'} w-32 h-40 bg-neutral-800 border-2 border-neutral-600 rounded-t-lg shadow-2xl flex flex-col items-center justify-end overflow-hidden z-20`}>
     <div className="w-full h-full bg-neutral-700/50 flex items-center justify-center">
       <span className="text-neutral-500 text-sm">Portrait</span>
     </div>
     <div className="w-full bg-neutral-900 py-1 text-center border-t border-neutral-700">
       <span className="text-xs font-bold text-neutral-300">{name}</span>
     </div>
  </div>
);
