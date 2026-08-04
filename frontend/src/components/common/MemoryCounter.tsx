import React from 'react';
import { Search } from 'lucide-react';

export const MemoryCounter: React.FC<{acquired: number, total: number}> = ({ acquired, total }) => (
  <div className="absolute bottom-6 left-6 z-40">
    <div className="flex items-center gap-2 px-4 py-2 bg-neutral-900/90 backdrop-blur-md border border-neutral-700 rounded-full shadow-lg">
      <Search size={16} className="text-amber-500" />
      <span className="text-sm font-medium text-neutral-300">
        발견한 단서 <span className="text-white font-bold">{acquired}</span> / {total}
      </span>
    </div>
  </div>
);
