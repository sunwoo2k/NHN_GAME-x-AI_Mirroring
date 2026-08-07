import React, { useEffect, useRef, useState } from 'react';
import { ChevronUp, X } from 'lucide-react';
import type { Clue } from '../../game/types';
import { ObjectiveNote } from '../../components/common/ObjectiveNote';
import { MemoryCounter } from '../../components/common/MemoryCounter';
import { MemoryNoteButton } from '../../components/common/MemoryNoteButton';
import {
  DAY3_EXPLORATION_OBJECTIVE,
  DAY3_FLASHBACK_GLITCH_LINE_INDEX,
  DAY3_FLASHBACK_LINES,
  DAY3_FLASHBACK_TEXT,
  DAY3_MEDICINE_INSPECT_TEXT,
  DAY3_MIRROR_INSPECT_TEXT,
  DAY3_SUBTITLE,
} from '../../data/day3';

const DAY3_ROOM_BACKGROUND = '/assets/day3/bedroom-night-background.png';
const DAY3_BED_FLASHBACK_IMAGE = '/assets/day3/bedroom-flashback.png';

const MESSAGE_DURATION_MS = 1800;
const FLASHBACK_GLITCH_DURATION_MS = 380;

// Placeholder coordinates estimated for the night bedroom scene — nudge these
// once the real artwork composition is visible, same as the Day 1 hotspots.
const DAY3_HOTSPOTS = {
  brokenFrame: { left: '31%', top: '26%' },
  mirror: { left: '13%', top: '16%' },
  medicine: { left: '34%', top: '63%' },
  bed: { left: '63%', top: '54%' },
} as const;

const Day3GlowHotspot: React.FC<{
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
    className="day3-glow-hotspot group absolute z-30 flex h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center focus:outline-none"
  >
    <span className="day3-hotspot-halo" aria-hidden="true" />
    <span className="day3-hotspot-ring" aria-hidden="true" />
    <span className="day3-hotspot-core" aria-hidden="true" />
    {label && <span className="day3-hotspot-label">{label}</span>}
  </button>
);

export const Day3ExplorationScreen: React.FC<{
  clues: Clue[];
  openModal: (clueId: string) => void;
  openNotebook: () => void;
  onNextDay: () => void;
  day3RequiredClueComplete: boolean;
}> = ({ clues, openModal, openNotebook, onNextDay, day3RequiredClueComplete }) => {
  const [backgroundFailed, setBackgroundFailed] = useState(false);
  const [flashbackImageFailed, setFlashbackImageFailed] = useState(false);
  const [inspectMessage, setInspectMessage] = useState<string | null>(null);
  const [flashbackVisible, setFlashbackVisible] = useState(false);
  const [flashbackLineIdx, setFlashbackLineIdx] = useState(0);
  const [flashbackGlitchActive, setFlashbackGlitchActive] = useState(false);

  const messageTimerRef = useRef<number | null>(null);
  const flashbackGlitchPlayedRef = useRef(false);
  const flashbackGlitchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (messageTimerRef.current !== null) {
        window.clearTimeout(messageTimerRef.current);
      }
      if (flashbackGlitchTimerRef.current !== null) {
        window.clearTimeout(flashbackGlitchTimerRef.current);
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

  const openFlashback = () => {
    if (flashbackVisible) return;
    flashbackGlitchPlayedRef.current = false;
    setFlashbackGlitchActive(false);
    setFlashbackLineIdx(0);
    setFlashbackVisible(true);
  };

  const closeFlashback = () => {
    if (flashbackGlitchTimerRef.current !== null) {
      window.clearTimeout(flashbackGlitchTimerRef.current);
      flashbackGlitchTimerRef.current = null;
    }
    setFlashbackVisible(false);
  };

  const advanceFlashback = () => {
    if (flashbackGlitchActive) return;

    if (flashbackLineIdx < DAY3_FLASHBACK_LINES.length - 1) {
      setFlashbackLineIdx((previous) => previous + 1);
      return;
    }

    closeFlashback();
  };

  // Fire a brief glitch once, right before the flashback's final line.
  useEffect(() => {
    if (
      !flashbackVisible ||
      flashbackLineIdx !== DAY3_FLASHBACK_GLITCH_LINE_INDEX ||
      flashbackGlitchPlayedRef.current
    ) {
      return;
    }

    flashbackGlitchPlayedRef.current = true;
    setFlashbackGlitchActive(true);

    flashbackGlitchTimerRef.current = window.setTimeout(() => {
      setFlashbackGlitchActive(false);
      flashbackGlitchTimerRef.current = null;
    }, FLASHBACK_GLITCH_DURATION_MS);

    return () => {
      if (flashbackGlitchTimerRef.current !== null) {
        window.clearTimeout(flashbackGlitchTimerRef.current);
        flashbackGlitchTimerRef.current = null;
      }
    };
  }, [flashbackVisible, flashbackLineIdx]);

  const flashbackLine = DAY3_FLASHBACK_LINES[flashbackLineIdx];
  const isFlashbackLastLine = flashbackLineIdx === DAY3_FLASHBACK_LINES.length - 1;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0c0d10]">
      <style>{`
        .day3-glow-hotspot { cursor: pointer; outline: none; }

        .day3-hotspot-halo {
          position: absolute;
          width: 48px;
          height: 48px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.16);
          filter: blur(7px);
          opacity: 0.7;
          animation: day3-hotspot-pulse 1.8s ease-in-out infinite;
          transition: opacity 220ms ease, transform 220ms ease;
        }

        .day3-hotspot-ring {
          position: absolute;
          width: 24px;
          height: 24px;
          border-radius: 9999px;
          border: 1.7px solid rgba(255, 255, 255, 0.62);
          background: rgba(255, 255, 255, 0.025);
          filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.75));
          transition: border-color 220ms ease, transform 220ms ease;
        }

        .day3-hotspot-core {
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

        .day3-glow-hotspot:hover .day3-hotspot-halo,
        .day3-glow-hotspot:focus-visible .day3-hotspot-halo {
          opacity: 1;
          transform: scale(1.18);
        }

        .day3-glow-hotspot:hover .day3-hotspot-ring,
        .day3-glow-hotspot:focus-visible .day3-hotspot-ring {
          border-color: rgba(255, 255, 255, 0.98);
          transform: scale(1.18);
        }

        .day3-glow-hotspot:hover .day3-hotspot-core,
        .day3-glow-hotspot:focus-visible .day3-hotspot-core {
          background: #ffffff;
          transform: scale(1.3);
        }

        @keyframes day3-hotspot-pulse {
          0%, 100% { opacity: 0.46; transform: scale(0.92); }
          50% { opacity: 0.8; transform: scale(1.08); }
        }

        .day3-hotspot-label {
          position: absolute;
          top: -34px;
          white-space: nowrap;
          border: 1px solid rgba(255, 255, 255, 0.28);
          background: rgba(10, 10, 12, 0.9);
          color: #eceef5;
          font-size: 11px;
          font-family: serif;
          padding: 4px 10px;
          border-radius: 3px;
          opacity: 0;
          pointer-events: none;
          transition: opacity 220ms ease;
        }

        .day3-glow-hotspot:hover .day3-hotspot-label,
        .day3-glow-hotspot:focus-visible .day3-hotspot-label {
          opacity: 1;
        }

        @keyframes day3-message-in {
          from { opacity: 0; transform: translate(-50%, 8px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }

        @keyframes day3-flashback-glitch {
          0% { transform: translate(0, 0); opacity: 1; }
          20% { transform: translate(-3px, 1px); opacity: 0.7; }
          40% { transform: translate(3px, -1px); opacity: 1; }
          60% { transform: translate(-2px, -1px); opacity: 0.75; }
          80% { transform: translate(2px, 1px); opacity: 1; }
          100% { transform: translate(0, 0); opacity: 1; }
        }
      `}</style>

      {!backgroundFailed ? (
        <img
          src={DAY3_ROOM_BACKGROUND}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover sepia saturate-[.35] contrast-105 brightness-[.55]"
          onError={(event) => {
            console.error(
              'Day3 탐색 배경 이미지 로딩 실패:',
              event.currentTarget.src,
            );
            setBackgroundFailed(true);
          }}
        />
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#2c2d33] via-[#18191d] to-[#0a0a0c]" />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/78" />

      <div className="absolute left-6 top-20 z-40">
        <span className="font-serif text-sm tracking-[0.3em] text-neutral-300/85">
          {DAY3_SUBTITLE}
        </span>
      </div>

      <ObjectiveNote text={DAY3_EXPLORATION_OBJECTIVE} />

      <Day3GlowHotspot
        ariaLabel="부서진 액자 조사"
        left={DAY3_HOTSPOTS.brokenFrame.left}
        top={DAY3_HOTSPOTS.brokenFrame.top}
        onClick={() => openModal('c3')}
      />
      <Day3GlowHotspot
        ariaLabel="거울 조사"
        left={DAY3_HOTSPOTS.mirror.left}
        top={DAY3_HOTSPOTS.mirror.top}
        onClick={() => showMessage(DAY3_MIRROR_INSPECT_TEXT)}
      />
      <Day3GlowHotspot
        ariaLabel="약봉투 조사"
        left={DAY3_HOTSPOTS.medicine.left}
        top={DAY3_HOTSPOTS.medicine.top}
        onClick={() => showMessage(DAY3_MEDICINE_INSPECT_TEXT)}
      />
      <Day3GlowHotspot
        ariaLabel="침대에서 기억 떠올리기"
        left={DAY3_HOTSPOTS.bed.left}
        top={DAY3_HOTSPOTS.bed.top}
        onClick={openFlashback}
      />

      {inspectMessage && (
        <div
          className="absolute bottom-[13%] left-1/2 z-40 -translate-x-1/2 border border-[#4a4a52] bg-[#0e0e10]/95 px-7 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
          style={{ animation: 'day3-message-in 220ms ease-out both' }}
        >
          <p className="whitespace-nowrap font-serif text-base text-[#e5e6ee]">
            {inspectMessage}
          </p>
        </div>
      )}

      <MemoryCounter acquired={acquiredCount} total={clues.length} />
      <MemoryNoteButton onClick={openNotebook} />

      {day3RequiredClueComplete && (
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
            Day 4로
          </span>
        </button>
      )}

      {flashbackVisible && (
        <div
          className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-6 backdrop-blur-sm"
          onClick={advanceFlashback}
        >
          <button
            type="button"
            aria-label="플래시백 닫기"
            onClick={(event) => {
              event.stopPropagation();
              closeFlashback();
            }}
            className="absolute right-6 top-6 z-10 border border-[#4a4a52] bg-[#1a1a1d]/85 p-2 text-neutral-300 shadow transition hover:bg-[#26262b] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300/60"
          >
            <X size={22} />
          </button>

          <div
            className="flex w-full max-w-2xl flex-col items-center gap-5"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="max-w-md text-center font-serif text-sm italic text-neutral-400">
              {DAY3_FLASHBACK_TEXT}
            </p>

            {!flashbackImageFailed ? (
              <img
                src={DAY3_BED_FLASHBACK_IMAGE}
                alt="침대 위 기억 플래시백"
                className="max-h-[45vh] w-full rounded object-contain shadow-2xl sepia saturate-[.3] contrast-105 brightness-[.65]"
                onError={(event) => {
                  console.error(
                    'Day3 침대 플래시백 이미지 로딩 실패:',
                    event.currentTarget.src,
                  );
                  setFlashbackImageFailed(true);
                }}
              />
            ) : (
              <div className="flex h-64 w-full max-w-md items-center justify-center rounded border border-[#3a393f] bg-gradient-to-br from-[#2c2d33] via-[#18191d] to-[#0a0a0c]">
                <span className="text-sm tracking-widest text-neutral-500">
                  MEMORY
                </span>
              </div>
            )}

            <div
              className="w-full cursor-pointer border border-[#4a4a52] bg-[#0e0e10]/92 px-8 py-5 text-center shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
              onClick={advanceFlashback}
            >
              {flashbackGlitchActive ? (
                <div className="relative overflow-hidden py-1">
                  <p
                    className="font-mono text-base font-bold tracking-[0.15em] text-red-500"
                    style={{
                      animation: `day3-flashback-glitch ${FLASHBACK_GLITCH_DURATION_MS}ms steps(3) infinite`,
                    }}
                  >
                    {DAY3_FLASHBACK_TEXT}
                  </p>
                </div>
              ) : (
                <>
                  <p className="mb-1 font-serif text-sm font-bold tracking-wider text-neutral-400">
                    {flashbackLine.speaker}
                  </p>
                  <p className="font-serif text-lg leading-relaxed text-[#eceef5]">
                    {flashbackLine.text}
                  </p>
                  <p className="mt-3 font-serif text-xs tracking-widest text-neutral-500">
                    {isFlashbackLastLine ? '클릭하여 닫기' : '클릭하여 계속'}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
