import React, { useEffect, useRef, useState } from 'react';
import { ChevronUp } from 'lucide-react';
import type { Clue } from '../../game/types';
import { ObjectiveNote } from '../../components/common/ObjectiveNote';
import { MemoryCounter } from '../../components/common/MemoryCounter';
import { MemoryNoteButton } from '../../components/common/MemoryNoteButton';
import {
  DAY4_CALENDAR_INSPECT_TEXT,
  DAY4_EXPLORATION_OBJECTIVE,
  DAY4_SUBTITLE,
  DAY4_WINDOW_INSPECT_TEXT,
} from '../../data/day4';

const DAY4_ROOM_BACKGROUND = '/assets/day4/bedroom-tension-background.png';

const MESSAGE_DURATION_MS = 1800;

// Placeholder coordinates estimated for the tense bedroom scene — nudge
// these once the real artwork composition is visible, same as the Day 3
// hotspots.
const DAY4_HOTSPOTS = {
  drawer: { left: '30%', top: '62%' },
  window: { left: '75%', top: '30%' },
  calendar: { left: '16%', top: '24%' },
} as const;

const Day4GlowHotspot: React.FC<{
  ariaLabel: string;
  label?: string;
  left: string;
  top: string;
  onClick: () => void;
}> = ({ ariaLabel, label, left, top, onClick }) => (
  <button
    type="button"
    aria-label={ariaLabel}
    onClick={onClick}
    style={{ left, top }}
    className="day4-glow-hotspot group absolute z-30 flex h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center focus:outline-none"
  >
    <span className="day4-hotspot-halo" aria-hidden="true" />
    <span className="day4-hotspot-ring" aria-hidden="true" />
    <span className="day4-hotspot-core" aria-hidden="true" />
    {label && <span className="day4-hotspot-label">{label}</span>}
  </button>
);

export const Day4ExplorationScreen: React.FC<{
  clues: Clue[];
  openModal: (clueId: string) => void;
  openNotebook: () => void;
  onNextDay: () => void;
  day4RequiredClueComplete: boolean;
}> = ({ clues, openModal, openNotebook, onNextDay, day4RequiredClueComplete }) => {
  const [backgroundFailed, setBackgroundFailed] = useState(false);
  const [inspectMessage, setInspectMessage] = useState<string | null>(null);
  const messageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (messageTimerRef.current !== null) {
        window.clearTimeout(messageTimerRef.current);
      }
    };
  }, []);

  const showMessage = (message: string) => {
    setInspectMessage(message);

    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current);
    }

    messageTimerRef.current = window.setTimeout(() => {
      setInspectMessage(null);
      messageTimerRef.current = null;
    }, MESSAGE_DURATION_MS);
  };

  const acquiredCount = clues.filter((clue) => clue.acquired).length;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0d0a0b]">
      <style>{`
        .day4-glow-hotspot { cursor: pointer; outline: none; }

        .day4-hotspot-halo {
          position: absolute;
          width: 48px;
          height: 48px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.16);
          filter: blur(7px);
          opacity: 0.7;
          animation: day4-hotspot-pulse 1.8s ease-in-out infinite;
          transition: opacity 220ms ease, transform 220ms ease;
        }

        .day4-hotspot-ring {
          position: absolute;
          width: 24px;
          height: 24px;
          border-radius: 9999px;
          border: 1.7px solid rgba(255, 255, 255, 0.62);
          background: rgba(255, 255, 255, 0.025);
          filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.75));
          transition: border-color 220ms ease, transform 220ms ease;
        }

        .day4-hotspot-core {
          position: absolute;
          width: 9px;
          height: 9px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.95);
          filter:
            drop-shadow(0 0 3px rgba(255, 255, 255, 1))
            drop-shadow(0 0 8px rgba(255, 255, 255, 0.85));
          transition: transform 220ms ease, background 220ms ease;
        }

        .day4-glow-hotspot:hover .day4-hotspot-halo,
        .day4-glow-hotspot:focus-visible .day4-hotspot-halo {
          opacity: 1;
          transform: scale(1.18);
        }

        .day4-glow-hotspot:hover .day4-hotspot-ring,
        .day4-glow-hotspot:focus-visible .day4-hotspot-ring {
          border-color: rgba(255, 255, 255, 0.98);
          transform: scale(1.18);
        }

        .day4-glow-hotspot:hover .day4-hotspot-core,
        .day4-glow-hotspot:focus-visible .day4-hotspot-core {
          background: #ffffff;
          transform: scale(1.3);
        }

        @keyframes day4-hotspot-pulse {
          0%, 100% { opacity: 0.46; transform: scale(0.92); }
          50% { opacity: 0.8; transform: scale(1.08); }
        }

        .day4-hotspot-label {
          position: absolute;
          top: -34px;
          white-space: nowrap;
          border: 1px solid rgba(255, 255, 255, 0.28);
          background: rgba(10, 8, 8, 0.9);
          color: #ece5e5;
          font-size: 11px;
          font-family: serif;
          padding: 4px 10px;
          border-radius: 3px;
          opacity: 0;
          pointer-events: none;
          transition: opacity 220ms ease;
        }

        .day4-glow-hotspot:hover .day4-hotspot-label,
        .day4-glow-hotspot:focus-visible .day4-hotspot-label {
          opacity: 1;
        }

        @keyframes day4-message-in {
          from { opacity: 0; transform: translate(-50%, 8px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>

      {!backgroundFailed ? (
        <img
          src={DAY4_ROOM_BACKGROUND}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover sepia-[.2] saturate-[.4] contrast-105 brightness-[.5]"
          onError={(event) => {
            console.error(
              'Day4 탐색 배경 이미지 로딩 실패:',
              event.currentTarget.src,
            );
            setBackgroundFailed(true);
          }}
        />
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#302426] via-[#1a1415] to-[#0a0808]" />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/78" />

      <div className="absolute left-6 top-20 z-40">
        <span className="font-serif text-sm tracking-[0.3em] text-neutral-300/85">
          {DAY4_SUBTITLE}
        </span>
      </div>

      <ObjectiveNote text={DAY4_EXPLORATION_OBJECTIVE} />

      <Day4GlowHotspot
        ariaLabel="서랍 속 약봉투 조사"
        left={DAY4_HOTSPOTS.drawer.left}
        top={DAY4_HOTSPOTS.drawer.top}
        onClick={() => openModal('c4')}
      />
      <Day4GlowHotspot
        ariaLabel="창밖 조사"
        left={DAY4_HOTSPOTS.window.left}
        top={DAY4_HOTSPOTS.window.top}
        onClick={() => showMessage(DAY4_WINDOW_INSPECT_TEXT)}
      />
      <Day4GlowHotspot
        ariaLabel="달력 조사"
        left={DAY4_HOTSPOTS.calendar.left}
        top={DAY4_HOTSPOTS.calendar.top}
        onClick={() => showMessage(DAY4_CALENDAR_INSPECT_TEXT)}
      />

      {inspectMessage && (
        <div
          className="absolute bottom-[13%] left-1/2 z-40 -translate-x-1/2 border border-[#544848] bg-[#100d0d]/95 px-7 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
          style={{ animation: 'day4-message-in 220ms ease-out both' }}
        >
          <p className="whitespace-nowrap font-serif text-base text-[#ece5e5]">
            {inspectMessage}
          </p>
        </div>
      )}

      <MemoryCounter acquired={acquiredCount} total={clues.length} />
      <MemoryNoteButton onClick={openNotebook} />

      {day4RequiredClueComplete && (
        <button
          type="button"
          onClick={onNextDay}
          className="group absolute bottom-[3%] left-1/2 z-40 -translate-x-1/2 border-0 bg-transparent px-8 py-2 font-serif text-neutral-200 transition hover:text-white focus:outline-none focus-visible:text-white"
        >
          <ChevronUp
            size={40}
            strokeWidth={1.25}
            className="mx-auto transition duration-300 group-hover:-translate-y-1 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.75)]"
          />
          <span className="mt-[-4px] block text-sm tracking-[0.25em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            Day 5로
          </span>
        </button>
      )}
    </div>
  );
};
