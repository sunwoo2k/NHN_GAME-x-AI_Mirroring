import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { Clue } from '../../game/types';
import { ObjectiveNote } from '../../components/common/ObjectiveNote';
import { MemoryCounter } from '../../components/common/MemoryCounter';
import { MemoryNoteButton } from '../../components/common/MemoryNoteButton';

export const Day1ExplorationScreen: React.FC<{
  day: number; clues: Clue[]; openModal: (clueId: string) => void; openNotebook: () => void;
  onTempNextDay: () => void; day1RequiredClueComplete: boolean;
}> = ({ day, clues, openModal, openNotebook, onTempNextDay, day1RequiredClueComplete }) => {

  // Calculate acquired count based on specific day rules
  const acquiredCount = day === 1
    ? clues.filter(c => c.id === 'c1' && c.acquired).length
    : clues.filter(c => c.acquired).length;
  const totalCount = day === 1 ? 1 : clues.length;

  return (
    <div className="w-full h-full bg-neutral-800 relative">
      <div className="w-full h-full flex items-center justify-center text-neutral-600 font-mono text-xl">
        [ 거실 배경 ]
      </div>

      <ObjectiveNote text={day === 1 ? "방 안을 둘러보고 단서를 찾으세요." : "단서를 더 수집하세요."} />
      <MemoryCounter acquired={acquiredCount} total={totalCount} />
      <MemoryNoteButton onClick={openNotebook} />

      {/* Day 1 Photo Hotspot */}
      {day === 1 && (
        <button
          aria-label="사진 액자 조사"
          className="absolute left-[20%] top-[40%] w-32 h-32 border-4 border-dashed border-amber-500/80 hover:border-amber-400 bg-amber-500/20 cursor-pointer flex items-center justify-center group z-40 transition-all focus:outline-none focus:ring-4 focus:ring-amber-500"
          onClick={() => openModal('c1')}
        >
          <span className="absolute -top-10 bg-black/90 text-amber-200 px-3 py-1 border border-amber-700/50 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded pointer-events-none shadow-md">
            사진 액자 조사
          </span>
          <ImageIcon size={32} className="text-amber-500/50 group-hover:text-amber-400/80 transition-colors" />
        </button>
      )}

      {/* Day 1 Progression Button */}
      {day === 1 && day1RequiredClueComplete && (
        <button
          onClick={onTempNextDay}
          className="absolute bottom-28 right-1/2 translate-x-1/2 px-10 py-4 font-bold text-neutral-900 bg-amber-500 hover:bg-amber-400 rounded-lg z-40 animate-bounce shadow-[0_0_20px_rgba(245,158,11,0.4)] focus:outline-none focus:ring-4 focus:ring-amber-300 transition-colors"
        >
          Day 2로 이동
        </button>
      )}
    </div>
  );
};
