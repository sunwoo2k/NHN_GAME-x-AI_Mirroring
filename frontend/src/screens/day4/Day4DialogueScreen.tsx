import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  FastForward,
  Pause,
  Play,
  Save as SaveIcon,
  Settings,
} from 'lucide-react';
import type { DialogueLine } from '../../game/types';
import type { ScreenName } from '../../game/screenTypes';
import {
  DAY4_DIALOGUE_GLITCH_LINE_INDEX,
  DAY4_DIALOGUE_OBJECTIVE,
  DAY4_GLITCH_TEXT,
  DAY4_SUBTITLE,
} from '../../data/day4';

const AUTO_ADVANCE_DURATION_MS = 2200;
const GLITCH_DURATION_MS = 380; // within the requested 300-450ms window
const DAY4_DIALOGUE_BACKGROUND = '/assets/day4/bedroom-tension-background.png';
const SOPHIE_PORTRAIT = '/assets/day1/sophie-portrait.png';
const NOAH_PORTRAIT = '/assets/day1/noah-portrait.png';

type DialogueMenuButtonProps = {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  title?: string;
  onClick?: () => void;
};

const DialogueMenuButton: React.FC<DialogueMenuButtonProps> = ({
  label,
  icon,
  active = false,
  disabled = false,
  title,
  onClick,
}) => (
  <button
    type="button"
    title={title}
    disabled={disabled}
    onClick={(event) => {
      event.stopPropagation();
      onClick?.();
    }}
    className={`day4-dialogue-menu-button ${active ? 'is-active' : ''}`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export const Day4DialogueScreen: React.FC<{
  dialogueData: DialogueLine[];
  onNextScreen: (screen: ScreenName) => void;
}> = ({ dialogueData, onNextScreen }) => {
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [backgroundFailed, setBackgroundFailed] = useState(false);
  const [sophiePortraitFailed, setSophiePortraitFailed] = useState(false);
  const [noahPortraitFailed, setNoahPortraitFailed] = useState(false);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const glitchPlayedRef = useRef(false);
  const glitchTimerRef = useRef<number | null>(null);

  const currentLine = dialogueData[dialogueIdx] ?? {
    speaker: '',
    text: '',
  };

  const handleAdvance = useCallback(() => {
    if (logOpen || glitchActive || dialogueData.length === 0) return;

    if (dialogueIdx < dialogueData.length - 1) {
      setDialogueIdx((previous) => previous + 1);
      return;
    }

    setAutoEnabled(false);
    onNextScreen('Exploration');
  }, [dialogueData.length, dialogueIdx, glitchActive, logOpen, onNextScreen]);

  const handleSkip = () => {
    if (dialogueData.length === 0) return;

    setAutoEnabled(false);
    setDialogueIdx(dialogueData.length - 1);
  };

  useEffect(() => {
    if (!autoEnabled || logOpen || glitchActive) return;

    const timer = window.setTimeout(handleAdvance, AUTO_ADVANCE_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [autoEnabled, dialogueIdx, glitchActive, handleAdvance, logOpen]);

  // Fire the glitch beat exactly once, the first time the target line is shown.
  useEffect(() => {
    if (
      dialogueIdx !== DAY4_DIALOGUE_GLITCH_LINE_INDEX ||
      glitchPlayedRef.current
    ) {
      return;
    }

    glitchPlayedRef.current = true;
    setGlitchActive(true);

    glitchTimerRef.current = window.setTimeout(() => {
      setGlitchActive(false);
      glitchTimerRef.current = null;
    }, GLITCH_DURATION_MS);

    return () => {
      if (glitchTimerRef.current !== null) {
        window.clearTimeout(glitchTimerRef.current);
        glitchTimerRef.current = null;
      }
    };
  }, [dialogueIdx]);

  useEffect(() => {
    return () => {
      if (glitchTimerRef.current !== null) {
        window.clearTimeout(glitchTimerRef.current);
      }
    };
  }, []);

  const portraitSrc =
    currentLine.speaker === '소피'
      ? sophiePortraitFailed
        ? null
        : SOPHIE_PORTRAIT
      : currentLine.speaker === '노아'
        ? noahPortraitFailed
          ? null
          : NOAH_PORTRAIT
        : null;

  const portraitAlign = currentLine.speaker === '노아' ? 'left' : 'right';

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#2d2226] via-[#1c1417] to-[#0d0a0b]">
      <style>{`
        @keyframes day4-paper-arrow {
          0%, 100% { transform: translateX(0); opacity: .58; }
          50% { transform: translateX(4px); opacity: 1; }
        }

        @keyframes day4-line-glitch {
          0% { transform: translate(0, 0); opacity: 1; }
          20% { transform: translate(-3px, 1px); opacity: 0.7; }
          40% { transform: translate(3px, -1px); opacity: 1; }
          60% { transform: translate(-2px, -1px); opacity: 0.75; }
          80% { transform: translate(2px, 1px); opacity: 1; }
          100% { transform: translate(0, 0); opacity: 1; }
        }

        @keyframes day4-scene-shake {
          0%, 100% { transform: translate(0, 0); }
          20% { transform: translate(-2px, 1px); }
          40% { transform: translate(2px, -1px); }
          60% { transform: translate(-1px, 1px); }
          80% { transform: translate(1px, -1px); }
        }

        .day4-scene-glitching {
          animation: day4-scene-shake ${GLITCH_DURATION_MS}ms linear;
        }

        .day4-paper-panel {
          position: relative;
          color: #221b1a;
          border: 2px solid #2c2224;
          background-color: rgba(202, 190, 190, 0.97);
          background-image:
            url('/assets/ui/paper-panel-texture.png'),
            radial-gradient(circle at 14% 18%, rgba(255,255,255,.20), transparent 22%),
            radial-gradient(circle at 83% 72%, rgba(24,20,20,.16), transparent 26%);
          background-size: cover, auto, auto;
          background-blend-mode: multiply, normal, normal;
          box-shadow:
            inset 0 0 0 2px rgba(56,44,44,.26),
            inset 0 0 32px rgba(20,16,16,.18),
            0 12px 40px rgba(0,0,0,.58);
          clip-path: polygon(
            0.5% 3%, 4% 0.5%, 18% 1.4%, 34% 0.4%, 55% 1.2%,
            72% 0.2%, 94% 1.1%, 99.5% 4%, 99% 93%, 96% 99%,
            74% 98.5%, 52% 99.4%, 31% 98.4%, 5% 99%, 0.3% 95%
          );
        }

        .day4-paper-panel::before {
          content: "";
          position: absolute;
          inset: 7px;
          border: 1px solid rgba(34,26,26,.4);
          pointer-events: none;
          clip-path: inherit;
        }

        .day4-speaker-tag {
          position: absolute;
          z-index: 2;
          left: 22px;
          top: -17px;
          min-width: 155px;
          padding: 9px 34px 9px 38px;
          border: 1px solid #5c4c4c;
          color: #ece5e5;
          text-align: center;
          font-family: serif;
          font-weight: 700;
          letter-spacing: .12em;
          background:
            radial-gradient(circle at 18% 50%, rgba(255,255,255,.10), transparent 20%),
            linear-gradient(180deg, #130f10, #241d1e);
          box-shadow:
            inset 0 0 12px rgba(255,255,255,.05),
            0 5px 14px rgba(0,0,0,.4);
          clip-path: polygon(5% 8%, 21% 0, 77% 4%, 96% 16%, 100% 77%, 89% 100%, 13% 96%, 0 76%, 3% 22%);
        }

        .day4-dialogue-menu-button {
          display: inline-flex;
          min-width: 92px;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 8px 13px;
          border: 1px solid #2f2526;
          color: #221b1a;
          font-family: serif;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .08em;
          background:
            linear-gradient(180deg, rgba(255,255,255,.14), rgba(20,16,16,.08)),
            #bab0af;
          box-shadow:
            inset 0 1px rgba(255,255,255,.38),
            0 2px 7px rgba(0,0,0,.28);
          clip-path: polygon(3% 3%, 97% 0, 100% 88%, 94% 100%, 4% 96%, 0 12%);
          transition: transform 150ms ease, filter 150ms ease;
        }

        .day4-dialogue-menu-button:hover:not(:disabled),
        .day4-dialogue-menu-button:focus-visible:not(:disabled) {
          transform: translateY(-1px);
          filter: brightness(1.08);
          outline: none;
        }

        .day4-dialogue-menu-button:active:not(:disabled) {
          transform: translateY(1px);
          filter: brightness(.94);
        }

        .day4-dialogue-menu-button.is-active {
          color: #f2eaea;
          background:
            linear-gradient(180deg, rgba(255,255,255,.08), rgba(0,0,0,.12)),
            #29201f;
        }

        .day4-dialogue-menu-button:disabled {
          cursor: not-allowed;
          opacity: .45;
        }
      `}</style>

      {!backgroundFailed ? (
        <img
          src={DAY4_DIALOGUE_BACKGROUND}
          alt=""
          className="absolute inset-0 h-full w-full object-cover sepia-[.2] saturate-[.4] contrast-105 brightness-[.5]"
          onError={(event) => {
            console.error(
              'Day4 대화 배경 이미지 로딩 실패:',
              event.currentTarget.src,
            );
            setBackgroundFailed(true);
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#302426] via-[#1a1415] to-[#0a0808]" />
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/80" />

      <div
        className={`absolute inset-0 ${glitchActive ? 'day4-scene-glitching' : ''}`}
      >
        <div className="absolute left-6 top-20 z-40 flex flex-col items-start gap-2 animate-fade-in">
          <span className="font-serif text-sm tracking-[0.3em] text-neutral-300/85">
            {DAY4_SUBTITLE}
          </span>
          <div className="border border-[#544848] bg-[#100d0d]/88 px-4 py-2 shadow-lg backdrop-blur-sm">
            <p className="text-xs font-medium tracking-wide text-[#e4dcdc]">
              <span className="mr-2 text-neutral-400">▶</span>
              {DAY4_DIALOGUE_OBJECTIVE}
            </p>
          </div>
        </div>

        {currentLine.speaker && (
          <div
            className={`absolute bottom-[142px] z-20 h-[52%] w-[28%] max-w-[390px] ${
              portraitAlign === 'left' ? 'left-[5%]' : 'right-[5%]'
            }`}
          >
            {portraitSrc ? (
              <img
                src={portraitSrc}
                alt={currentLine.speaker}
                className="h-full w-full object-contain object-bottom grayscale-[.35] sepia-[.15] saturate-50 brightness-90 drop-shadow-[0_15px_20px_rgba(0,0,0,.75)]"
                onError={(event) => {
                  console.error(
                    'Day4 캐릭터 이미지 로딩 실패:',
                    event.currentTarget.src,
                  );
                  if (currentLine.speaker === '소피') {
                    setSophiePortraitFailed(true);
                  } else {
                    setNoahPortraitFailed(true);
                  }
                }}
              />
            ) : (
              <div className="flex h-full w-full items-end justify-center bg-gradient-to-t from-black/45 to-transparent pb-24">
                <span className="font-serif text-sm tracking-widest text-neutral-400">
                  {currentLine.speaker}
                </span>
              </div>
            )}
          </div>
        )}

        <div
          className="absolute inset-x-[1.5%] bottom-[1.5%] z-30"
          onClick={handleAdvance}
        >
          {!glitchActive && (
            <div className="day4-speaker-tag">
              {currentLine.speaker || '기록'}
            </div>
          )}

          <div className="day4-paper-panel min-h-[142px] px-9 pb-7 pt-9 md:px-12">
            {glitchActive ? (
              <div className="relative overflow-hidden py-3 text-center">
                <p
                  className="font-mono text-lg font-bold tracking-[0.18em] text-red-700 mix-blend-multiply"
                  style={{
                    animation: `day4-line-glitch ${GLITCH_DURATION_MS}ms steps(3) infinite`,
                  }}
                >
                  {DAY4_GLITCH_TEXT}
                </p>
                <p
                  className="absolute inset-0 py-3 font-mono text-lg font-bold tracking-[0.18em] text-cyan-900/70 mix-blend-multiply"
                  style={{
                    animation: `day4-line-glitch ${GLITCH_DURATION_MS}ms steps(3) infinite reverse`,
                  }}
                >
                  {DAY4_GLITCH_TEXT}
                </p>
              </div>
            ) : (
              <>
                <p className="min-h-[3.4rem] pr-16 font-serif text-[clamp(17px,1.3vw,23px)] leading-[1.7] text-[#1e1918] animate-fade-in">
                  {currentLine.text}
                </p>
                <div
                  className="absolute bottom-5 right-8 flex items-center gap-1 font-serif text-sm text-[#554848]"
                  style={{
                    animation: 'day4-paper-arrow 1.15s ease-in-out infinite',
                  }}
                >
                  클릭하여 진행 <ChevronRight size={17} />
                </div>
              </>
            )}
          </div>

          <div
            className="mt-1 flex items-center justify-end gap-2"
            onClick={(event) => event.stopPropagation()}
          >
            <DialogueMenuButton
              label="AUTO"
              icon={autoEnabled ? <Pause size={14} /> : <Play size={14} />}
              active={autoEnabled}
              disabled={glitchActive}
              onClick={() => setAutoEnabled((previous) => !previous)}
            />
            <DialogueMenuButton
              label="SKIP"
              icon={<FastForward size={14} />}
              disabled={glitchActive}
              onClick={handleSkip}
            />
            <DialogueMenuButton
              label="LOG"
              icon={<BookOpen size={14} />}
              active={logOpen}
              onClick={() => {
                setAutoEnabled(false);
                setLogOpen((previous) => !previous);
              }}
            />
            <DialogueMenuButton
              label="SAVE"
              icon={<SaveIcon size={14} />}
              disabled
              title="저장 기능은 추후 연결 예정"
            />
            <DialogueMenuButton
              label="MENU"
              icon={<Settings size={14} />}
              disabled
              title="메뉴 기능은 추후 연결 예정"
            />
          </div>
        </div>
      </div>

      {logOpen && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/78 p-8 backdrop-blur-sm"
          onClick={() => setLogOpen(false)}
        >
          <div
            className="day4-paper-panel relative max-h-[76vh] w-full max-w-3xl overflow-y-auto px-10 py-9"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between border-b border-[#5c4c4c]/50 pb-3">
              <h2 className="font-serif text-2xl font-bold tracking-[0.15em] text-[#1e1918]">
                대화 기록
              </h2>
              <button
                type="button"
                onClick={() => setLogOpen(false)}
                className="border border-[#3a2f2f] bg-[#241d1e] px-4 py-1 font-serif text-sm text-[#ece5e5] hover:bg-[#332a2a] focus:outline-none focus:ring-2 focus:ring-[#6c6060]"
              >
                닫기
              </button>
            </div>

            <div className="space-y-5">
              {dialogueData.slice(0, dialogueIdx + 1).map((line, index) => (
                <div
                  key={`${line.speaker}-${index}`}
                  className="border-l-2 border-[#4c4242] pl-4"
                >
                  <p className="mb-1 font-serif text-sm font-bold tracking-wider text-[#524646]">
                    {line.speaker}
                  </p>
                  <p className="font-serif leading-relaxed text-[#1e1918]">
                    {line.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
