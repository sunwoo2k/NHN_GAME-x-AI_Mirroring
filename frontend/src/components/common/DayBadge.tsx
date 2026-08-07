import React from 'react';

export const DayBadge: React.FC<{ day: number }> = ({ day }) => (
  <div className="px-5 py-2 bg-neutral-900/90 backdrop-blur-md rounded-full font-serif font-bold text-lg tracking-widest shadow-lg border border-neutral-700">
    DAY {day}
  </div>
);
