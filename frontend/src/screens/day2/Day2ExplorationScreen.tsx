import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronUp, Search, X } from 'lucide-react';
import type { Clue } from '../../game/types';
import { ObjectiveNote } from '../../components/common/ObjectiveNote';
import { MemoryCounter } from '../../components/common/MemoryCounter';
import { MemoryNoteButton } from '../../components/common/MemoryNoteButton';

const DAY2_ROOM_BACKGROUND = '/assets/day2/living-room-background.png';
const DAY2_CALENDAR_CLOSEUP = '/assets/day2/calendar-closeup.png';
const DAY2_SOFA_FLASHBACK = '/assets/day2/sofa-flashback.png';

const MESSAGE_DURATION_MS = 1800;

type OverlayName = 'calendar' | 'sofa' | null;

const activateWithKeyboard = (
  event: React.KeyboardEvent<SVGGElement>,
  action: () => void,
) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  action();
};


const Day2GlowMarker: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g className="day2-hotspot-marker" aria-hidden="true">
    <circle className="day2-hotspot-halo" cx={x} cy={y} r={24} />
    <circle className="day2-hotspot-ring" cx={x} cy={y} r={12} />
    <circle className="day2-hotspot-core" cx={x} cy={y} r={5} />
  </g>
);

export const Day2ExplorationScreen: React.FC<{
  clues: Clue[];
  openModal: (clueId: string) => void;
  openNotebook: () => void;
  onNextDay: () => void;
  day2RequiredClueComplete: boolean;
}> = ({
  clues,
  openModal,
  openNotebook,
  onNextDay,
  day2RequiredClueComplete,
}) => {
  const [backgroundFailed, setBackgroundFailed] = useState(false);
  const [calendarImageFailed, setCalendarImageFailed] = useState(false);
  const [sofaImageFailed, setSofaImageFailed] = useState(false);
  const [overlay, setOverlay] = useState<OverlayName>(null);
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
    <div className="relative h-full w-full overflow-hidden bg-[#17130f]">
      <style>{`
        .day2-svg-hotspot {
          cursor: pointer;
          outline: none;
        }

        .day2-hotspot-shape {
          fill: rgba(255, 255, 255, 0.001);
          stroke: transparent;
          pointer-events: all;
        }

        .day2-hotspot-marker {
          pointer-events: none;
        }

        .day2-hotspot-halo {
          fill: rgba(255, 255, 255, 0.16);
          filter: blur(7px);
          opacity: 0.72;
          transform-box: fill-box;
          transform-origin: center;
          animation: day2-hotspot-pulse 1.8s ease-in-out infinite;
          transition: opacity 220ms ease, transform 220ms ease;
        }

        .day2-hotspot-ring {
          fill: rgba(255, 255, 255, 0.025);
          stroke: rgba(255, 255, 255, 0.66);
          stroke-width: 1.7;
          vector-effect: non-scaling-stroke;
          filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.78));
          transition: stroke 220ms ease, transform 220ms ease, opacity 220ms ease;
          transform-box: fill-box;
          transform-origin: center;
        }

        .day2-hotspot-core {
          fill: rgba(255, 255, 255, 0.96);
          filter:
            drop-shadow(0 0 3px rgba(255, 255, 255, 1))
            drop-shadow(0 0 8px rgba(255, 255, 255, 0.9));
          transition: transform 220ms ease, fill 220ms ease;
          transform-box: fill-box;
          transform-origin: center;
        }

        .day2-svg-hotspot:hover .day2-hotspot-halo,
        .day2-svg-hotspot:focus-visible .day2-hotspot-halo {
          opacity: 1;
          transform: scale(1.18);
        }

        .day2-svg-hotspot:hover .day2-hotspot-ring,
        .day2-svg-hotspot:focus-visible .day2-hotspot-ring {
          stroke: rgba(255, 255, 255, 0.98);
          transform: scale(1.18);
        }

        .day2-svg-hotspot:hover .day2-hotspot-core,
        .day2-svg-hotspot:focus-visible .day2-hotspot-core {
          fill: #ffffff;
          transform: scale(1.25);
        }

        @keyframes day2-hotspot-pulse {
          0%, 100% { opacity: 0.48; transform: scale(0.92); }
          50% { opacity: 0.82; transform: scale(1.08); }
        }

        @keyframes day2-message-in {
          from { opacity: 0; transform: translate(-50%, 8px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>

      {!backgroundFailed ? (
        <img
          src={DAY2_ROOM_BACKGROUND}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover sepia saturate-50 contrast-95"
          onError={(event) => {
            console.error(
              'Day2 거실 배경 이미지 로딩 실패:',
              event.currentTarget.src,
            );
            setBackgroundFailed(true);
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#514536] via-[#2f271f] to-[#17120f]" />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/18 via-transparent to-black/70" />

      <div className="absolute left-6 top-20 z-40">
        <span className="font-serif text-sm tracking-[0.3em] text-[#e2d3b7]/85">
          잔상
        </span>
      </div>

      <ObjectiveNote text="거실에서 소피가 남긴 기록을 찾아보기" />

      {/*
        SVG와 배경이 같은 1600×900 좌표계를 사용합니다.
        실제 배경 구도에 따라 아래 path/points만 조정하면 됩니다.
      */}
      <svg
        className="absolute inset-0 z-20 h-full w-full"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        aria-label="Day 2 거실 조사 대상"
      >
        {/* 휴대전화: 핵심 단서 */}
        <g
          className="day2-svg-hotspot"
          role="button"
          tabIndex={0}
          aria-label="휴대전화 음성 기록 조사"
          onClick={() => openModal('c2')}
          onKeyDown={(event) =>
            activateWithKeyboard(event, () => openModal('c2'))
          }
        >
          <polygon
            className="day2-hotspot-shape"
            points="705,520 840,512 858,590 716,598"
          />
          <Day2GlowMarker x={782} y={555} />
        </g>

        {/* 달력: 날짜와 날씨 확인 */}
        <g
          className="day2-svg-hotspot"
          role="button"
          tabIndex={0}
          aria-label="탁상 달력 조사"
          onClick={() => setOverlay('calendar')}
          onKeyDown={(event) =>
            activateWithKeyboard(event, () => setOverlay('calendar'))
          }
        >
          <polygon
            className="day2-hotspot-shape"
            points="321,260 425,263 433,397 318,395"
          />
          <Day2GlowMarker x={373} y={329} />
        </g>

        {/* 소파: 플래시백 */}
        <g
          className="day2-svg-hotspot"
          role="button"
          tabIndex={0}
          aria-label="소파에서 기억 떠올리기"
          onClick={() => setOverlay('sofa')}
          onKeyDown={(event) =>
            activateWithKeyboard(event, () => setOverlay('sofa'))
          }
        >
          <path
            className="day2-hotspot-shape"
            d="M813 488
               C842 492 866 504 887 514
               C904 520 918 510 928 502
               C931 527 923 553 900 580
               C866 584 831 585 795 584
               C800 555 806 520 813 488 Z"
          />
          <Day2GlowMarker x={860} y={540} />
        </g>

        {/* 서랍장: 일반 조사 */}
        <g
          className="day2-svg-hotspot"
          role="button"
          tabIndex={0}
          aria-label="서랍 조사"
          onClick={() => showMessage('작은 서랍장이다. 안에는 별다른 것이 없다.')}
          onKeyDown={(event) =>
            activateWithKeyboard(event, () =>
              showMessage('작은 서랍장이다. 안에는 별다른 것이 없다.'),
            )
          }
        >
          <polygon
            className="day2-hotspot-shape"
            points="294,579 412,585 418,723 291,733"
          />
          <Day2GlowMarker x={355} y={655} />
        </g>
      </svg>

      {inspectMessage && (
        <div
          className="absolute bottom-[13%] left-1/2 z-40 -translate-x-1/2 border border-[#746654] bg-[#17130f]/95 px-7 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
          style={{ animation: 'day2-message-in 220ms ease-out both' }}
        >
          <p className="whitespace-nowrap font-serif text-base text-[#eee7d8]">
            {inspectMessage}
          </p>
        </div>
      )}

      <MemoryCounter acquired={acquiredCount} total={clues.length} />
      <MemoryNoteButton onClick={openNotebook} />

      {day2RequiredClueComplete && (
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
            Day 3로
          </span>
        </button>
      )}

      {overlay === 'calendar' && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/86 p-6 backdrop-blur-sm"
          onClick={() => setOverlay(null)}
        >
          <section
            className="relative w-full max-w-3xl border-2 border-[#756651] bg-[#cfc1a7] p-4 shadow-[0_24px_70px_rgba(0,0,0,.75)]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              aria-label="달력 닫기"
              onClick={() => setOverlay(null)}
              className="absolute right-4 top-4 z-10 border border-[#5d4f3e] bg-[#d8cab0] p-2 text-[#30271f] hover:bg-[#eadfc9] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <X size={22} />
            </button>

            <header className="mb-4 flex items-center gap-3 border-b border-[#81715b]/55 pb-3">
              <CalendarDays size={24} />
              <h2 className="font-serif text-2xl font-bold tracking-[0.12em] text-[#30271f]">
                달력 확인
              </h2>
            </header>

            {!calendarImageFailed ? (
              <img
                src={DAY2_CALENDAR_CLOSEUP}
                alt="05.12가 표시된 달력"
                className="max-h-[60vh] w-full object-contain sepia saturate-50 contrast-95"
                onError={() => setCalendarImageFailed(true)}
              />
            ) : (
              <div className="flex h-72 items-center justify-center bg-[#4a4035] text-[#d9ccb4]">
                <CalendarDays size={54} />
              </div>
            )}

            <p className="mt-4 text-center font-serif text-lg text-[#3e3328]">
              05.12. 그날의 일정 위로 짧은 메모가 여러 번 덧쓰여 있다.
            </p>
          </section>
        </div>
      )}

      {overlay === 'sofa' && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 p-6 backdrop-blur-sm"
          onClick={() => setOverlay(null)}
        >
          <section
            className="relative w-full max-w-5xl border-2 border-[#756651] bg-[#cfc1a7] p-3 shadow-[0_24px_80px_rgba(0,0,0,.8)]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              aria-label="플래시백 닫기"
              onClick={() => setOverlay(null)}
              className="absolute right-4 top-4 z-10 border border-[#5d4f3e] bg-[#d8cab0] p-2 text-[#30271f] hover:bg-[#eadfc9] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <X size={22} />
            </button>

            {!sofaImageFailed ? (
              <img
                src={DAY2_SOFA_FLASHBACK}
                alt="소파에서 떠오른 기억"
                className="max-h-[66vh] w-full object-contain sepia saturate-50 contrast-95"
                onError={() => setSofaImageFailed(true)}
              />
            ) : (
              <div className="flex h-80 items-center justify-center bg-[#40372e]">
                <Search size={54} className="text-[#d7c9ad]" />
              </div>
            )}

            <div className="border-t border-[#81715b]/55 px-8 py-5 text-center">
              <p className="font-serif text-lg leading-relaxed text-[#3b3026]">
                소피는 이 소파에서 비에 젖은 머리를 말리며 웃고 있었다.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
