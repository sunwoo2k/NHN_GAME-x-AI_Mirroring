import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import type { Clue } from '../../game/types';
import { ObjectiveNote } from '../../components/common/ObjectiveNote';
import { MemoryCounter } from '../../components/common/MemoryCounter';
import { MemoryNoteButton } from '../../components/common/MemoryNoteButton';
import {
  DAY1_DIALOGUE_SUBTITLE,
  DAY1_EXPLORATION_OBJECTIVE,
  DAY1_PLANT_INSPECT_TEXT,
  DAY1_DRAWER_INSPECT_TEXT,
  DAY1_BACK_TO_ROOM_LABEL,
  DAY1_BED_FLASHBACK_TEXT,
} from '../../data/day1';

const DAY1_ROOM_BACKGROUND = '/assets/day1/bedroom-background.png';
const DAY1_DRESSER_BACKGROUND = '/assets/day1/dresser-closeup.png';
const DAY1_BED_FLASHBACK_IMAGE = '/assets/day1/bed-flashback.png';
const UI_PAPER_TEXTURE = '/assets/ui/paper-panel-texture.png';

const INSPECT_MESSAGE_DURATION_MS = 1800;
const VIEW_FADE_OUT_MS = 280;
const VIEW_TRANSITION_TOTAL_MS = 760;

type ExplorationView = 'room' | 'dresser';
type TransitionStage = 'idle' | 'leaving' | 'entering';

const activateWithKeyboard = (
  event: React.KeyboardEvent<SVGGElement>,
  action: () => void,
) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  action();
};


const Day1GlowMarker: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g className="day1-hotspot-marker" aria-hidden="true">
    <circle className="day1-hotspot-halo" cx={x} cy={y} r={24} />
    <circle className="day1-hotspot-ring" cx={x} cy={y} r={12} />
    <circle className="day1-hotspot-core" cx={x} cy={y} r={5} />
  </g>
);

export const Day1ExplorationScreen: React.FC<{
  day: number;
  clues: Clue[];
  openModal: (clueId: string) => void;
  openNotebook: () => void;
  onTempNextDay: () => void;
  day1RequiredClueComplete: boolean;
}> = ({
  day,
  clues,
  openModal,
  openNotebook,
  onTempNextDay,
  day1RequiredClueComplete,
}) => {
  const [view, setView] = useState<ExplorationView>('room');
  const [transitionStage, setTransitionStage] =
    useState<TransitionStage>('idle');
  const [plantMessageVisible, setPlantMessageVisible] = useState(false);
  const [drawerMessageVisible, setDrawerMessageVisible] = useState(false);
  const [flashbackVisible, setFlashbackVisible] = useState(false);

  const [roomBackgroundFailed, setRoomBackgroundFailed] = useState(false);
  const [dresserBackgroundFailed, setDresserBackgroundFailed] = useState(false);
  const [bedFlashbackImageFailed, setBedFlashbackImageFailed] = useState(false);

  const isNavigatingRef = useRef(false);
  const plantTimerRef = useRef<number | null>(null);
  const drawerTimerRef = useRef<number | null>(null);
  const viewSwapTimerRef = useRef<number | null>(null);
  const viewUnlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (plantTimerRef.current !== null) {
        window.clearTimeout(plantTimerRef.current);
      }
      if (drawerTimerRef.current !== null) {
        window.clearTimeout(drawerTimerRef.current);
      }
      if (viewSwapTimerRef.current !== null) {
        window.clearTimeout(viewSwapTimerRef.current);
      }
      if (viewUnlockTimerRef.current !== null) {
        window.clearTimeout(viewUnlockTimerRef.current);
      }
    };
  }, []);

  const acquiredCount =
    day === 1
      ? clues.filter((clue) => clue.id === 'c1' && clue.acquired).length
      : clues.filter((clue) => clue.acquired).length;
  const totalCount = day === 1 ? 1 : clues.length;

  const moveToView = (nextView: ExplorationView) => {
    if (isNavigatingRef.current || view === nextView) return;

    isNavigatingRef.current = true;
    setTransitionStage('leaving');

    viewSwapTimerRef.current = window.setTimeout(() => {
      setView(nextView);
      setTransitionStage('entering');
      viewSwapTimerRef.current = null;
    }, VIEW_FADE_OUT_MS);

    viewUnlockTimerRef.current = window.setTimeout(() => {
      setTransitionStage('idle');
      isNavigatingRef.current = false;
      viewUnlockTimerRef.current = null;
    }, VIEW_TRANSITION_TOTAL_MS);
  };

  const handlePlantInspect = () => {
    if (plantMessageVisible) return;

    setPlantMessageVisible(true);

    if (plantTimerRef.current !== null) {
      window.clearTimeout(plantTimerRef.current);
    }

    plantTimerRef.current = window.setTimeout(() => {
      setPlantMessageVisible(false);
      plantTimerRef.current = null;
    }, INSPECT_MESSAGE_DURATION_MS);
  };

  const handleDrawerInspect = () => {
    if (drawerMessageVisible) return;

    setDrawerMessageVisible(true);

    if (drawerTimerRef.current !== null) {
      window.clearTimeout(drawerTimerRef.current);
    }

    drawerTimerRef.current = window.setTimeout(() => {
      setDrawerMessageVisible(false);
      drawerTimerRef.current = null;
    }, INSPECT_MESSAGE_DURATION_MS);
  };

  const activeLayerClass = (targetView: ExplorationView) => {
    const isActive = view === targetView;

    if (!isActive) {
      return 'opacity-0 pointer-events-none scale-100';
    }

    if (transitionStage === 'leaving') {
      return 'opacity-0 pointer-events-none scale-[1.055]';
    }

    return 'opacity-100 pointer-events-auto scale-100';
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#17130f]">
      <style>{`
        .day1-svg-hotspot {
          cursor: pointer;
          outline: none;
        }

        .day1-hotspot-shape {
          fill: rgba(255, 255, 255, 0.001);
          stroke: transparent;
          pointer-events: all;
        }

        .day1-hotspot-marker {
          pointer-events: none;
        }

        .day1-hotspot-halo {
          fill: rgba(255, 255, 255, 0.16);
          filter: blur(7px);
          opacity: 0.72;
          transform-box: fill-box;
          transform-origin: center;
          animation: day1-hotspot-pulse 1.8s ease-in-out infinite;
          transition: opacity 220ms ease, transform 220ms ease;
        }

        .day1-hotspot-ring {
          fill: rgba(255, 255, 255, 0.025);
          stroke: rgba(255, 255, 255, 0.66);
          stroke-width: 1.7;
          vector-effect: non-scaling-stroke;
          filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.78));
          transition: stroke 220ms ease, transform 220ms ease, opacity 220ms ease;
          transform-box: fill-box;
          transform-origin: center;
        }

        .day1-hotspot-core {
          fill: rgba(255, 255, 255, 0.96);
          filter:
            drop-shadow(0 0 3px rgba(255, 255, 255, 1))
            drop-shadow(0 0 8px rgba(255, 255, 255, 0.9));
          transition: transform 220ms ease, fill 220ms ease;
          transform-box: fill-box;
          transform-origin: center;
        }

        .day1-svg-hotspot:hover .day1-hotspot-halo,
        .day1-svg-hotspot:focus-visible .day1-hotspot-halo {
          opacity: 1;
          transform: scale(1.18);
        }

        .day1-svg-hotspot:hover .day1-hotspot-ring,
        .day1-svg-hotspot:focus-visible .day1-hotspot-ring {
          stroke: rgba(255, 255, 255, 0.98);
          transform: scale(1.18);
        }

        .day1-svg-hotspot:hover .day1-hotspot-core,
        .day1-svg-hotspot:focus-visible .day1-hotspot-core {
          fill: #ffffff;
          transform: scale(1.25);
        }

        @keyframes day1-hotspot-pulse {
          0%, 100% { opacity: 0.48; transform: scale(0.92); }
          50% { opacity: 0.82; transform: scale(1.08); }
        }

        @keyframes day1-view-enter {
          from {
            opacity: 0;
            transform: scale(1.035);
            filter: brightness(0.45);
          }
          to {
            opacity: 1;
            transform: scale(1);
            filter: brightness(1);
          }
        }

        @keyframes day1-message-in {
          from {
            opacity: 0;
            transform: translate(-50%, 8px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
      `}</style>

      {day !== 1 && (
        <div className="flex h-full w-full items-center justify-center font-mono text-xl text-neutral-600">
          [ 거실 배경 ]
        </div>
      )}

      {day === 1 && (
        <>
          <div
            className={`absolute inset-0 origin-center transition-all duration-300 ease-in-out ${activeLayerClass('room')}`}
            style={
              view === 'room' && transitionStage === 'entering'
                ? { animation: 'day1-view-enter 480ms ease-out both' }
                : undefined
            }
          >
            {!roomBackgroundFailed ? (
              <img
                src={DAY1_ROOM_BACKGROUND}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover sepia saturate-50 contrast-95"
                onError={(event) => {
                  console.error(
                    'Day1 탐색 배경 이미지 로딩 실패:',
                    event.currentTarget.src,
                  );
                  setRoomBackgroundFailed(true);
                }}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#4b402e] via-[#292219] to-[#15110e]" />
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/65" />

            {/* SVG and background share the same 16:9 coordinate system.
                xMidYMid slice mirrors object-cover, so the outlines stay aligned. */}
            <svg
              className="absolute inset-0 z-20 h-full w-full"
              viewBox="0 0 1600 900"
              preserveAspectRatio="xMidYMid slice"
              aria-label="침실 조사 대상"
            >
              {/* Photo frame: from this distance, move closer first. */}
              <g
                className="day1-svg-hotspot"
                role="button"
                tabIndex={0}
                aria-label="사진 액자 가까이 보기"
                onClick={() => moveToView('dresser')}
                onKeyDown={(event) =>
                  activateWithKeyboard(event, () => moveToView('dresser'))
                }
              >
                <polygon
                  className="day1-hotspot-shape"
                  points="333,264 421,253 445,359 348,374"
                />
                <Day1GlowMarker x={420} y={360} />
              </g>

              {/* Top drawer: also enters the close-up view. */}
              <g
                className="day1-svg-hotspot"
                role="button"
                tabIndex={0}
                aria-label="서랍장 가까이 보기"
                onClick={() => moveToView('dresser')}
                onKeyDown={(event) =>
                  activateWithKeyboard(event, () => moveToView('dresser'))
                }
              >
                <polygon
                  className="day1-hotspot-shape"
                  points="78,388 510,385 510,491 84,499"
                />
                <Day1GlowMarker x={390} y={580} />
              </g>

              {/* Plant. */}
              <g
                className="day1-svg-hotspot"
                role="button"
                tabIndex={0}
                aria-label="화분 조사"
                onClick={handlePlantInspect}
                onKeyDown={(event) =>
                  activateWithKeyboard(event, handlePlantInspect)
                }
              >
                <path
                  className="day1-hotspot-shape"
                  d="M526 432
                     C518 398 520 361 533 333
                     C517 316 509 294 523 282
                     C540 294 549 309 554 326
                     C557 297 568 270 588 264
                     C597 283 590 307 578 328
                     C600 310 624 307 634 321
                     C624 343 603 355 580 361
                     C603 367 618 386 613 402
                     C593 408 573 397 560 381
                     L575 430
                     Z"
                />
                <path
                  className="day1-hotspot-shape"
                  d="M528 431 L590 431 L579 490 L539 490 Z"
                />
                <Day1GlowMarker x={620} y={430} />
              </g>

              {/* Bed silhouette. */}
              <g
                className="day1-svg-hotspot"
                role="button"
                tabIndex={0}
                aria-label="침대에서 기억 떠올리기"
                onClick={() => setFlashbackVisible(true)}
                onKeyDown={(event) =>
                  activateWithKeyboard(event, () =>
                    setFlashbackVisible(true),
                  )
                }
              >
                <path
                  className="day1-hotspot-shape"
                  d="M790 365
                     C929 346 1265 349 1436 366
                     C1492 372 1522 399 1532 444
                     L1547 633
                     C1537 690 1480 724 1394 744
                     C1170 789 873 790 674 752
                     C626 739 597 704 601 658
                     L622 525
                     C631 470 674 425 731 402
                     C749 386 767 375 790 365
                     Z"
                />
                <Day1GlowMarker x={1060} y={585} />
              </g>
            </svg>

            {/* Directional movement is a separate, small control—not a giant rectangle. */}
            {!day1RequiredClueComplete && (
              <button
              type="button"
              aria-label="서랍장 앞으로 이동"
              onClick={() => moveToView('dresser')}
              disabled={transitionStage !== 'idle'}
              className="group absolute bottom-[3%] left-1/2 z-30 -translate-x-1/2 border-0 bg-transparent px-7 py-2 text-neutral-300 transition hover:text-amber-100 focus:outline-none focus-visible:text-amber-100 disabled:pointer-events-none"
            >
              <ChevronUp
                size={42}
                strokeWidth={1.25}
                className="mx-auto transition duration-300 group-hover:-translate-y-1 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)] group-focus-visible:-translate-y-1"
              />
              <span className="mt-[-4px] block font-serif text-sm tracking-[0.3em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                앞으로
              </span>
              </button>
            )}

            {plantMessageVisible && (
              <div
                className="absolute bottom-[13%] left-1/2 z-40 -translate-x-1/2 border border-[#7f6c4f] bg-[#17130f]/95 px-7 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
                style={{
                  animation: 'day1-message-in 220ms ease-out both',
                  backgroundImage: `linear-gradient(rgba(23,19,15,.94), rgba(23,19,15,.94)), url("${UI_PAPER_TEXTURE}")`,
                }}
              >
                <p className="whitespace-nowrap font-serif text-base text-[#e9dcc4]">
                  {DAY1_PLANT_INSPECT_TEXT}
                </p>
              </div>
            )}
          </div>

          <div
            className={`absolute inset-0 origin-center transition-all duration-300 ease-in-out ${activeLayerClass('dresser')}`}
            style={
              view === 'dresser' && transitionStage === 'entering'
                ? { animation: 'day1-view-enter 480ms ease-out both' }
                : undefined
            }
          >
            {!dresserBackgroundFailed ? (
              <img
                src={DAY1_DRESSER_BACKGROUND}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover sepia saturate-50 contrast-95"
                onError={(event) => {
                  console.error(
                    'Day1 서랍장 근접 이미지 로딩 실패:',
                    event.currentTarget.src,
                  );
                  setDresserBackgroundFailed(true);
                }}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#51432f] via-[#2d241b] to-[#15110e]" />
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/72" />

            <svg
              className="absolute inset-0 z-20 h-full w-full"
              viewBox="0 0 1600 900"
              preserveAspectRatio="xMidYMid slice"
              aria-label="서랍장 근접 조사 대상"
            >
              {/* Close-up photo frame. Adjust only these points if the source close-up changes. */}
              <g
                className="day1-svg-hotspot"
                role="button"
                tabIndex={0}
                aria-label="사진 액자 조사"
                onClick={() => openModal('c1')}
                onKeyDown={(event) =>
                  activateWithKeyboard(event, () => openModal('c1'))
                }
              >
                <polygon
                  className="day1-hotspot-shape"
                  points="874,86 1242,82 1287,498 842,510"
                />
                <Day1GlowMarker x={1060} y={292} />
              </g>

              {/* Drawer front. */}
              <g
                className="day1-svg-hotspot"
                role="button"
                tabIndex={0}
                aria-label="서랍 조사"
                onClick={handleDrawerInspect}
                onKeyDown={(event) =>
                  activateWithKeyboard(event, handleDrawerInspect)
                }
              >
                <polygon
                  className="day1-hotspot-shape"
                  points="258,512 1352,502 1320,828 284,833"
                />
                <Day1GlowMarker x={800} y={670} />
              </g>
            </svg>

            {!day1RequiredClueComplete && (
              <button
              type="button"
              aria-label="방으로 돌아가기"
              onClick={() => moveToView('room')}
              disabled={transitionStage !== 'idle'}
              className="group absolute bottom-[3%] left-1/2 z-30 -translate-x-1/2 border-0 bg-transparent px-7 py-2 text-neutral-300 transition hover:text-amber-100 focus:outline-none focus-visible:text-amber-100 disabled:pointer-events-none"
            >
              <span className="block font-serif text-sm tracking-[0.3em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                {DAY1_BACK_TO_ROOM_LABEL}
              </span>
              <ChevronDown
                size={42}
                strokeWidth={1.25}
                className="mx-auto mt-[-4px] transition duration-300 group-hover:translate-y-1 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.9)] group-focus-visible:translate-y-1"
              />
              </button>
            )}

            {drawerMessageVisible && (
              <div
                className="absolute bottom-[13%] left-1/2 z-40 max-w-md -translate-x-1/2 border border-[#7f6c4f] bg-[#17130f]/95 px-7 py-3 text-center shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
                style={{
                  animation: 'day1-message-in 220ms ease-out both',
                  backgroundImage: `linear-gradient(rgba(23,19,15,.94), rgba(23,19,15,.94)), url("${UI_PAPER_TEXTURE}")`,
                }}
              >
                <p className="font-serif text-base text-[#e9dcc4]">
                  {DAY1_DRAWER_INSPECT_TEXT}
                </p>
              </div>
            )}
          </div>

          {/* A brief blackout hides the background swap and creates forward motion. */}
          <div
            className={`pointer-events-none absolute inset-0 z-[35] bg-black transition-opacity duration-300 ${
              transitionStage === 'leaving' ? 'opacity-75' : 'opacity-0'
            }`}
          />

          <div className="absolute left-6 top-20 z-40 animate-fade-in">
            <span className="font-serif text-sm tracking-[0.3em] text-amber-200/80">
              {DAY1_DIALOGUE_SUBTITLE}
            </span>
          </div>
        </>
      )}

      <ObjectiveNote
        text={
          day === 1
            ? DAY1_EXPLORATION_OBJECTIVE
            : '단서를 더 수집하세요.'
        }
      />
      <MemoryCounter acquired={acquiredCount} total={totalCount} />
      <MemoryNoteButton onClick={openNotebook} />

      {day === 1 && day1RequiredClueComplete && (
        <button
          type="button"
          onClick={onTempNextDay}
          aria-label="Day 2로 이동"
          className="group absolute bottom-[3%] left-1/2 z-40 -translate-x-1/2 border-0 bg-transparent px-8 py-2 font-serif text-neutral-200 transition hover:text-white focus:outline-none focus-visible:text-white"
        >
          <ChevronUp
            size={40}
            strokeWidth={1.25}
            className="mx-auto transition duration-300 group-hover:-translate-y-1 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.75)] group-focus-visible:-translate-y-1"
          />
          <span className="mt-[-4px] block text-sm tracking-[0.25em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            Day 2로
          </span>
        </button>
      )}

      {day === 1 && flashbackVisible && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 p-8 backdrop-blur-sm animate-fade-in"
          onClick={() => setFlashbackVisible(false)}
        >
          <button
            type="button"
            aria-label="플래시백 닫기"
            onClick={(event) => {
              event.stopPropagation();
              setFlashbackVisible(false);
            }}
            className="absolute right-6 top-6 z-10 border border-[#806c4c] bg-[#d8c7a8] p-2 text-[#30261c] transition hover:bg-[#ebddc1] focus:outline-none focus:ring-2 focus:ring-stone-200/70"
          >
            <X size={24} />
          </button>

          <div
            className="relative flex max-h-full max-w-5xl flex-col items-center border-2 border-[#8b7552] bg-[#cfc0a4] p-3 shadow-[0_25px_80px_rgba(0,0,0,0.75)]"
            onClick={(event) => event.stopPropagation()}
            style={{
              backgroundImage:
                `url("${UI_PAPER_TEXTURE}"), radial-gradient(circle at 20% 15%, rgba(255,255,255,.18), transparent 25%), radial-gradient(circle at 75% 80%, rgba(80,55,25,.12), transparent 28%)`,
              backgroundSize: '420px 420px, auto, auto',
            }}
          >
            {!bedFlashbackImageFailed ? (
              <img
                src={DAY1_BED_FLASHBACK_IMAGE}
                alt="침대 위 기억 플래시백"
                className="max-h-[63vh] max-w-full object-contain sepia-[.12] saturate-75"
                onError={(event) => {
                  console.error(
                    'Day1 침대 플래시백 이미지 로딩 실패:',
                    event.currentTarget.src,
                  );
                  setBedFlashbackImageFailed(true);
                }}
              />
            ) : (
              <div className="flex h-64 w-full max-w-2xl items-center justify-center bg-gradient-to-br from-[#4a3f2f] via-[#2c2419] to-[#171310]">
                <span className="text-sm tracking-widest text-amber-200/40">
                  MEMORY
                </span>
              </div>
            )}

            <div className="w-full border-t border-[#8e7958] px-8 py-5 text-center">
              <p className="font-serif text-lg leading-relaxed text-[#2f251b]">
                {DAY1_BED_FLASHBACK_TEXT}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};