import React from 'react';
import { Book, X } from 'lucide-react';
import type { Clue } from '../../game/types';
import { EvidenceCard } from '../../components/memory/EvidenceCard';

export const MemoryNotebookScreen: React.FC<{clues: Clue[], onClose: () => void}> = ({ clues, onClose }) => (
  <div className="absolute inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-8 animate-fade-in">
    <div className="w-full max-w-4xl h-full max-h-[800px] bg-[#1a1a1a] rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-neutral-800 flex flex-col overflow-hidden relative">

      <div className="bg-neutral-900 p-6 flex justify-between items-center border-b border-neutral-800">
        <h2 className="text-3xl font-serif font-bold text-amber-500 tracking-wider flex items-center gap-3">
          <Book size={32} /> 기억 노트
        </h2>
        <button onClick={onClose} className="p-2 text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-700 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-500">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {clues.map(clue => <EvidenceCard key={clue.id} clue={clue} />)}
        </div>
      </div>
    </div>
  </div>
);
