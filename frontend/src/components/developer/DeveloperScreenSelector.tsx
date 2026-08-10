import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ScreenName } from '../../game/screenTypes';

interface DevPanelButton {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

export const DeveloperScreenSelector: React.FC<{
  currentScreen: ScreenName;
  currentDay: number;
  inspectClueId: string | null;
  setScreen: (screen: ScreenName) => void;
  setDay: (day: number) => void;
  openInspectScreen: (day: number, clueId: string) => void;
  openNotebookScreen: (day: number) => void;
  resetDay1State: () => void;
  resetDay2State: () => void;
  resetDay3State: () => void;
  resetDay4State: () => void;
  resetAllState: () => void;
}> = ({
  currentScreen,
  currentDay,
  inspectClueId,
  setScreen,
  setDay,
  openInspectScreen,
  openNotebookScreen,
  resetDay1State,
  resetDay2State,
  resetDay3State,
  resetDay4State,
  resetAllState,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditableTarget =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        Boolean(target?.isContentEditable);

      if (isEditableTarget) return;

      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'd') {
        event.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const goto = (day: number, screen: ScreenName) => () => {
    setDay(day);
    setScreen(screen);
  };

  const buttons: DevPanelButton[] = [
    {
      label: 'Title',
      isActive: currentDay === 0 && currentScreen === 'Title',
      onClick: goto(0, 'Title'),
    },
    {
      label: 'Prologue',
      isActive: currentDay === 0 && currentScreen === 'Prologue',
      onClick: goto(0, 'Prologue'),
    },
    {
      label: 'Day 1 Dialogue',
      isActive: currentDay === 1 && currentScreen === 'Dialogue',
      onClick: goto(1, 'Dialogue'),
    },
    {
      label: 'Day 1 Exploration',
      isActive: currentDay === 1 && currentScreen === 'Exploration',
      onClick: goto(1, 'Exploration'),
    },
    {
      label: 'Day 1 Photo Inspect',
      isActive:
        currentScreen === 'InspectModal' &&
        currentDay === 1 &&
        inspectClueId === 'c1',
      onClick: () => openInspectScreen(1, 'c1'),
    },
    {
      label: 'Day 1 Memory Notebook',
      isActive: currentDay === 1 && currentScreen === 'MemoryNotebook',
      onClick: () => openNotebookScreen(1),
    },
    {
      label: 'Day 2 Dialogue',
      isActive: currentDay === 2 && currentScreen === 'Dialogue',
      onClick: goto(2, 'Dialogue'),
    },
    {
      label: 'Day 2 Exploration',
      isActive: currentDay === 2 && currentScreen === 'Exploration',
      onClick: goto(2, 'Exploration'),
    },
    {
      label: 'Day 2 Voice Record Inspect',
      isActive:
        currentScreen === 'InspectModal' &&
        currentDay === 2 &&
        inspectClueId === 'c2',
      onClick: () => openInspectScreen(2, 'c2'),
    },
    {
      label: 'Day 3 Dialogue',
      isActive: currentDay === 3 && currentScreen === 'Dialogue',
      onClick: goto(3, 'Dialogue'),
    },
    {
      label: 'Day 3 Exploration',
      isActive: currentDay === 3 && currentScreen === 'Exploration',
      onClick: goto(3, 'Exploration'),
    },
    {
      label: 'Day 3 Frame Inspect',
      isActive:
        currentScreen === 'InspectModal' &&
        currentDay === 3 &&
        inspectClueId === 'c3',
      onClick: () => openInspectScreen(3, 'c3'),
    },
    {
      label: 'Day 4 Dialogue',
      isActive: currentDay === 4 && currentScreen === 'Dialogue',
      onClick: goto(4, 'Dialogue'),
    },
    {
      label: 'Day 4 Exploration',
      isActive: currentDay === 4 && currentScreen === 'Exploration',
      onClick: goto(4, 'Exploration'),
    },
    {
      label: 'Day 4 Prescription Inspect',
      isActive:
        currentScreen === 'InspectModal' &&
        currentDay === 4 &&
        inspectClueId === 'c4',
      onClick: () => openInspectScreen(4, 'c4'),
    },
    {
      label: 'Day 5 Dialogue',
      isActive: currentDay === 5 && currentScreen === 'Dialogue',
      onClick: goto(5, 'Dialogue'),
    },
    {
      label: 'Day 5 Selection',
      isActive: currentScreen === 'Day5Selection',
      onClick: goto(5, 'Day5Selection'),
    },
    {
      label: 'Ending · 새장',
      isActive: currentScreen === 'EndingCage',
      onClick: goto(5, 'EndingCage'),
    },
    {
      label: 'Ending · 트루엔딩',
      isActive: currentScreen === 'EndingTruth',
      onClick: goto(5, 'EndingTruth'),
    },
  ];

  if (!isOpen) {
    return createPortal(
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        style={{ pointerEvents: 'auto', zIndex: 99999 }}
        className="fixed right-0 top-1/2 -translate-y-1/2 rounded-l-md border border-neutral-700 bg-neutral-900/90 px-2 py-3 font-mono text-[10px] font-bold tracking-widest text-amber-400 shadow-lg transition-colors hover:bg-neutral-800 hover:text-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        aria-label="Dev Panel 열기"
      >
        DEV
      </button>,
      document.body,
    );
  }

  return createPortal(
    <div
      style={{ pointerEvents: 'auto', zIndex: 99999 }}
      className="fixed right-0 top-1/2 max-h-[90vh] w-[196px] -translate-y-1/2 overflow-y-auto rounded-l-lg border border-neutral-700 bg-neutral-950/90 p-2 font-mono shadow-2xl backdrop-blur-sm"
    >
      <div className="sticky top-0 z-10 mb-2 flex items-center justify-between border-b border-neutral-700 bg-neutral-950/95 px-1 pb-1">
        <span className="text-[11px] font-bold tracking-widest text-amber-500">Dev Panel</span>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded px-1 text-[10px] text-neutral-500 transition-colors hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-500"
          aria-label="Dev Panel 접기"
        >
          ✕
        </button>
      </div>

      <div className="flex flex-col gap-1">
        {buttons.map((button) => (
          <button
            key={button.label}
            type="button"
            onClick={button.onClick}
            className={`truncate rounded px-2 py-1.5 text-left text-[11px] font-mono transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
              button.isActive
                ? 'bg-amber-600 text-white font-bold'
                : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700 hover:text-white'
            }`}
          >
            {button.label}
          </button>
        ))}
      </div>

      <div className="mt-2 flex flex-col gap-1 border-t border-neutral-700 pt-2">
        <button
          type="button"
          onClick={resetDay1State}
          className="rounded bg-red-950/70 px-2 py-1 text-left text-[10px] text-red-300 transition-colors hover:bg-red-900 hover:text-red-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-red-400"
        >
          [TEST] Day 1 상태 초기화
        </button>
        <button
          type="button"
          onClick={resetDay2State}
          className="rounded bg-red-950/70 px-2 py-1 text-left text-[10px] text-red-300 transition-colors hover:bg-red-900 hover:text-red-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-red-400"
        >
          [TEST] Day 2 상태 초기화
        </button>
        <button
          type="button"
          onClick={resetDay3State}
          className="rounded bg-red-950/70 px-2 py-1 text-left text-[10px] text-red-300 transition-colors hover:bg-red-900 hover:text-red-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-red-400"
        >
          [TEST] Day 3 상태 초기화
        </button>
        <button
          type="button"
          onClick={resetDay4State}
          className="rounded bg-red-950/70 px-2 py-1 text-left text-[10px] text-red-300 transition-colors hover:bg-red-900 hover:text-red-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-red-400"
        >
          [TEST] Day 4 상태 초기화
        </button>
        <button
          type="button"
          onClick={resetAllState}
          className="rounded bg-red-950/70 px-2 py-1 text-left text-[10px] text-red-300 transition-colors hover:bg-red-900 hover:text-red-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-red-400"
        >
          [TEST] 모든 진행 상태 초기화
        </button>
      </div>
    </div>,
    document.body,
  );
};
