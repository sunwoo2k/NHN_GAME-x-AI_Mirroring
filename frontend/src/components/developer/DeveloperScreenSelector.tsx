import React from 'react';
import type { ScreenName } from '../../game/screenTypes';

export const DeveloperScreenSelector: React.FC<{
  currentScreen: ScreenName;
  setScreen: (s: ScreenName) => void;
  setDay: (d: number) => void;
  resetDay1State: () => void;
}> = ({ currentScreen, setScreen, setDay, resetDay1State }) => {
  const screens: {label: string, id: ScreenName, d: number}[] = [
    { label: 'Title', id: 'Title', d: 0 }, { label: 'Day 0 Cutscene', id: 'Day0Cutscene', d: 0 }, { label: 'Prologue', id: 'Prologue', d: 0 },
    { label: 'Day 1 Dialogue', id: 'Dialogue', d: 1 }, { label: 'Day 1 Exploration', id: 'Exploration', d: 1 },
    { label: 'Day 2 Dialogue', id: 'Dialogue', d: 2 }, { label: 'Chat (Day 5)', id: 'Chat', d: 5 },
    { label: 'Video Call', id: 'VideoCall', d: 5 }, { label: 'Glitch Effect', id: 'Glitch', d: 3 },
    { label: 'Flashback', id: 'Flashback', d: 2 }, { label: 'Ending', id: 'TemporaryEnding', d: 0 }
  ];

  return (
    <div className="absolute right-0 top-1/2 -translate-y-1/2 bg-black/80 p-2 border border-neutral-700 rounded-l-lg z-[100] max-w-[150px] max-h-[80vh] overflow-y-auto">
      <div className="text-xs font-bold text-amber-500 mb-2 px-1 border-b border-neutral-700 pb-1 text-center">Dev Panel</div>
      <div className="flex flex-col gap-1">
        {screens.map(s => (
          <button
            key={s.label}
            onClick={() => { setDay(s.d); setScreen(s.id); }}
            className={`px-3 py-2 text-[11px] font-mono rounded text-left truncate transition-colors focus:outline-none focus:ring-1 focus:ring-amber-500 ${currentScreen === s.id ? 'bg-amber-600 text-white font-bold' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700 hover:text-white'}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="mt-4 pt-2 border-t border-neutral-700">
         <button
            onClick={resetDay1State}
            className="w-full px-2 py-1 text-[10px] bg-red-900/50 hover:bg-red-800 text-red-200 rounded transition-colors"
          >
            [TEST] Day 1 상태 초기화
          </button>
      </div>
    </div>
  );
};
