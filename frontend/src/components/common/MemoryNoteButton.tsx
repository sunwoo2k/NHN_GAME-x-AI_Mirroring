import React from 'react';
import { Book } from 'lucide-react';

export const MemoryNoteButton: React.FC<{onClick: () => void}> = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute bottom-6 right-6 z-40 px-6 py-3 bg-neutral-800/90 hover:bg-neutral-700 backdrop-blur-md border border-neutral-600 rounded-full shadow-lg transition-all flex items-center gap-2 group focus:outline-none focus:ring-2 focus:ring-amber-500"
  >
    <Book size={18} className="text-amber-500 group-hover:scale-110 transition-transform" />
    <span className="font-bold text-amber-100">기억 노트</span>
  </button>
);
