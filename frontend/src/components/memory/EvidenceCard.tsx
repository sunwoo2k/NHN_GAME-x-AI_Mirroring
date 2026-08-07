import React from 'react';
import { Search, Image as ImageIcon } from 'lucide-react';
import type { Clue } from '../../game/types';

export const EvidenceCard: React.FC<{ clue: Clue, onClick?: () => void }> = ({ clue, onClick }) => (
  <div
    onClick={onClick}
    className={`p-4 rounded-lg border ${clue.acquired ? 'bg-neutral-800 border-amber-900/50 hover:border-amber-700/80 cursor-pointer shadow-md' : 'bg-neutral-900/50 border-neutral-800 opacity-60'} transition-all`}
  >
    <div className="flex items-start gap-3">
      <div className={`p-2 rounded ${clue.acquired ? 'bg-amber-900/30 text-amber-500' : 'bg-neutral-800 text-neutral-600'}`}>
        {clue.acquired ? <ImageIcon size={20} /> : <Search size={20} />}
      </div>
      <div>
        <h4 className={`font-bold ${clue.acquired ? 'text-amber-100' : 'text-neutral-500'}`}>
          {clue.acquired ? clue.title : '미발견 단서'}
        </h4>
        <p className="text-sm text-neutral-400 mt-1 line-clamp-2">
          {clue.acquired ? clue.description : '조건을 만족하여 해금하세요.'}
        </p>
      </div>
    </div>
  </div>
);
