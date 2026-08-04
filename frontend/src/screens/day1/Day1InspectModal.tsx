import React from 'react';
import { X, Search, Image as ImageIcon } from 'lucide-react';
import type { Clue } from '../../game/types';

export const Day1InspectModal: React.FC<{
  clueId: string | null; clues: Clue[]; onClose: () => void; onAcquire: (id: string) => void;
  day1PhotoFlipped: boolean; setDay1PhotoFlipped: (f: boolean) => void;
  day1RequiredClueComplete: boolean; setDay1RequiredClueComplete: (c: boolean) => void;
}> = ({ clueId, clues, onClose, onAcquire, day1PhotoFlipped, setDay1PhotoFlipped, day1RequiredClueComplete, setDay1RequiredClueComplete }) => {
  if (!clueId) return null;
  const clue = clues.find(c => c.id === clueId) || clues[0];
  const isDay1Photo = clueId === 'c1';

  const handleFlip = (side: 'front' | 'back') => {
    setDay1PhotoFlipped(side === 'back');
    if (side === 'back') {
      // Set completion state
      setDay1RequiredClueComplete(true);
      // Acquire clue idempotently
      onAcquire(clueId);
    }
  };

  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-neutral-900 border border-neutral-700 w-full max-w-2xl h-[36rem] flex flex-col rounded-lg overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Success Banner */}
        {isDay1Photo && day1RequiredClueComplete && (
          <div className="absolute top-0 inset-x-0 bg-green-600/90 text-white text-center py-2 text-sm font-bold z-30 animate-fade-in shadow-md">
            ✓ 필수 실마리를 확인했습니다 (1/1)
          </div>
        )}

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-500 hover:text-white p-2 z-20 bg-neutral-800 rounded-full hover:bg-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-500"
          aria-label="모달 닫기"
        >
          <X size={24} />
        </button>

        <div className="flex-1 flex flex-col items-center justify-center p-8">

          {/* Visual Presentation Area */}
          <div className="w-full h-72 flex items-center justify-center mb-6 relative perspective-1000">
            {isDay1Photo ? (
              <div className="transition-all duration-500">
                {!day1PhotoFlipped ? (
                  /* Front of Photo */
                  <div className="flex flex-col items-center">
                    <div className="w-56 h-64 bg-white p-4 pb-14 shadow-xl transform -rotate-2 border border-neutral-200">
                      <div className="w-full h-full bg-neutral-300 flex items-center justify-center border border-neutral-400/50">
                        <ImageIcon size={56} className="text-neutral-500" />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Back of Photo */
                  <div className="flex flex-col items-center">
                    <div className="w-56 h-64 bg-[#f2ebd9] p-6 shadow-xl transform rotate-2 flex flex-col items-center justify-center border border-[#d3c8b1]">
                      <span className="text-6xl font-mono font-bold tracking-widest text-neutral-800/80 mb-6 border-b-2 border-neutral-800/20 pb-4">05.12</span>
                      <span className="text-sm font-serif text-neutral-700">우리가 처음 만난 날.</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-64 h-64 bg-neutral-800 border-4 border-neutral-700 flex items-center justify-center shadow-inner rounded-lg">
                <Search size={48} className="text-neutral-600" />
              </div>
            )}
          </div>

          {/* Text Area */}
          <h2 className="text-2xl font-bold text-neutral-100 mb-3 text-center">
            {isDay1Photo && day1PhotoFlipped ? "사진 뒷면" : clue.title}
          </h2>
          <p className="text-neutral-400 text-center max-w-md min-h-[3rem]">
            {isDay1Photo && day1PhotoFlipped ? "누군가 서둘러 적어둔 듯한 잉크 자국." : clue.description}
          </p>

          {/* Controls */}
          <div className="mt-6 flex gap-4">
            {isDay1Photo ? (
              <>
                <button
                  onClick={() => handleFlip('front')}
                  className={`px-8 py-3 rounded font-bold transition-colors border shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${!day1PhotoFlipped ? 'bg-amber-700 border-amber-600 text-white' : 'bg-neutral-800 border-neutral-600 text-neutral-400 hover:text-white hover:bg-neutral-700'}`}
                >
                  앞면
                </button>
                <button
                  onClick={() => handleFlip('back')}
                  className={`px-8 py-3 rounded font-bold transition-colors border shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${day1PhotoFlipped ? 'bg-amber-700 border-amber-600 text-white' : 'bg-neutral-800 border-neutral-600 text-neutral-400 hover:text-white hover:bg-neutral-700'}`}
                >
                  뒷면
                </button>
              </>
            ) : (
              !clue.acquired && (
                <button
                  onClick={() => { onAcquire(clueId); onClose(); }}
                  className="px-8 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded shadow-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  단서 획득하기
                </button>
              )
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
