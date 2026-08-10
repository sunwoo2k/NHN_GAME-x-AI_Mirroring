import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  BookOpen,
  Check,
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
  DAY1_DIALOGUE_SUBTITLE,
  DAY1_DIALOGUE_OBJECTIVE,
  DAY1_MEMORY_CHOICE_QUESTION,
  DAY1_MEMORY_CHOICES,
  DAY1_MEMORY_CONFIRM_LABEL,
  DAY1_MEMORY_RECORDED_TEXT,
  DAY1_MEMORY_NOTE_LABEL,
  DAY1_MEMORY_GLITCH_TEXT,
} from '../../data/day1';

type MemoryPhase = 'dialogue' | 'input' | 'recorded' | 'glitch';

const MEMORY_RECORDED_DURATION_MS = 700;
const MEMORY_GLITCH_DURATION_MS = 300;
const AUTO_ADVANCE_DURATION_MS = 2200;

const DAY1_DIALOGUE_BACKGROUND = '/assets/day1/dialogue-background.png';
const SOPHIE_PORTRAIT = '/assets/day1/sophie-portrait.png';
const NOAH_PORTRAIT = '/assets/day1/noah-portrait.png';
const UI_PAPER_TEXTURE = '/assets/ui/paper-panel-texture.png';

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
    className={`day1-dialogue-menu-button ${
      active ? 'is-active' : ''
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export const Day1DialogueScreen: React.FC<{
  day: number;
  dialogueData: DialogueLine[];
  onNextScreen: (screen: ScreenName) => void;
  selectedMemoryId: string | null;
  onSelectMemory: (id: string) => void;
}> = ({
  day,
  dialogueData,
  onNextScreen,
  selectedMemoryId,
  onSelectMemory,
}) => {
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [memoryPhase, setMemoryPhase] =
    useState<MemoryPhase>('dialogue');
  // The ID is the source of truth end-to-end (App state -> here -> the
  // server's /api/ai/chat). Never derive it by reverse-matching display
  // text, which breaks the moment a writer edits a choice's label.
  const [selectedChoiceId, setSelectedChoiceId] = useState<
    (typeof DAY1_MEMORY_CHOICES)[number]['id'] | null
  >(selectedMemoryId as (typeof DAY1_MEMORY_CHOICES)[number]['id'] | null);
  const firstMemoryText =
    DAY1_MEMORY_CHOICES.find((choice) => choice.id === selectedMemoryId)
      ?.label ?? '';
  const [backgroundFailed, setBackgroundFailed] = useState(false);
  const [sophiePortraitFailed, setSophiePortraitFailed] = useState(false);
  const [noahPortraitFailed, setNoahPortraitFailed] = useState(false);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const memorySubmittedRef = useRef(false);

  const currentLine = dialogueData[dialogueIdx] || dialogueData[0];
  const isFirstMemoryLine =
    day === 1 &&
    dialogueIdx === dialogueData.length - 1 &&
    !firstMemoryText;

  const handleAdvance = useCallback(() => {
    if (memoryPhase !== 'dialogue' || logOpen) return;

    if (isFirstMemoryLine) {
      setAutoEnabled(false);
      setMemoryPhase('input');
      return;
    }

    if (dialogueIdx < dialogueData.length - 1) {
      setDialogueIdx((previous) => previous + 1);
      return;
    }

    setAutoEnabled(false);
    onNextScreen('Exploration');
  }, [
    dialogueData.length,
    dialogueIdx,
    isFirstMemoryLine,
    logOpen,
    memoryPhase,
    onNextScreen,
  ]);

  const handleConfirmChoice = () => {
    if (memorySubmittedRef.current) return;
    if (!selectedChoiceId) return;

    const choice = DAY1_MEMORY_CHOICES.find(
      (item) => item.id === selectedChoiceId,
    );
    if (!choice) return;

    memorySubmittedRef.current = true;
    setAutoEnabled(false);
    onSelectMemory(choice.id);
    setMemoryPhase('recorded');
  };

  const handleSkip = () => {
    if (memoryPhase !== 'dialogue') return;

    setAutoEnabled(false);
    setDialogueIdx(Math.max(0, dialogueData.length - 1));
  };

  useEffect(() => {
    if (!autoEnabled || memoryPhase !== 'dialogue' || logOpen) return;

    const timer = window.setTimeout(
      handleAdvance,
      AUTO_ADVANCE_DURATION_MS,
    );

    return () => window.clearTimeout(timer);
  }, [
    autoEnabled,
    dialogueIdx,
    handleAdvance,
    logOpen,
    memoryPhase,
  ]);

  useEffect(() => {
    if (memoryPhase !== 'recorded') return;

    const timer = window.setTimeout(() => {
      setMemoryPhase('glitch');
    }, MEMORY_RECORDED_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [memoryPhase]);

  useEffect(() => {
    if (memoryPhase !== 'glitch') return;

    const timer = window.setTimeout(() => {
      onNextScreen('Chat');
    }, MEMORY_GLITCH_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [memoryPhase, onNextScreen]);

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

  const portraitAlign =
    currentLine.speaker === '노아' ? 'left' : 'right';

  const recordedCount =
    firstMemoryText ||
    memoryPhase === 'recorded' ||
    memoryPhase === 'glitch'
      ? 1
      : 0;

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#3a3226] via-[#241f1a] to-[#120f0c]">
      <style>{`
        @keyframes day1-memory-glitch {
          0% { transform: translate(0, 0); opacity: 1; }
          20% { transform: translate(-2px, 1px); opacity: 0.7; }
          40% { transform: translate(2px, -1px); opacity: 1; }
          60% { transform: translate(-1px, -1px); opacity: 0.75; }
          80% { transform: translate(1px, 1px); opacity: 1; }
          100% { transform: translate(0, 0); opacity: 1; }
        }

        @keyframes day1-paper-arrow {
          0%, 100% { transform: translateX(0); opacity: .58; }
          50% { transform: translateX(4px); opacity: 1; }
        }

        .day1-paper-panel {
          position: relative;
          color: #2d241a;
          border: 2px solid #33291f;
          background-color: rgba(220, 207, 179, 0.97);
          background-image:
            url("${UI_PAPER_TEXTURE}"),
            radial-gradient(circle at 14% 18%, rgba(255,255,255,.26), transparent 22%),
            radial-gradient(circle at 83% 72%, rgba(67,43,21,.10), transparent 26%),
            repeating-linear-gradient(
              0deg,
              rgba(63,45,26,.025) 0,
              rgba(63,45,26,.025) 1px,
              transparent 1px,
              transparent 4px
            );
          box-shadow:
            inset 0 0 0 2px rgba(98,75,49,.22),
            inset 0 0 32px rgba(79,52,27,.16),
            0 12px 40px rgba(0,0,0,.58);
          clip-path: polygon(
            0.5% 3%,
            4% 0.5%,
            18% 1.4%,
            34% 0.4%,
            55% 1.2%,
            72% 0.2%,
            94% 1.1%,
            99.5% 4%,
            99% 93%,
            96% 99%,
            74% 98.5%,
            52% 99.4%,
            31% 98.4%,
            5% 99%,
            0.3% 95%
          );
        }

        .day1-paper-panel::before {
          content: "";
          position: absolute;
          inset: 7px;
          border: 1px solid rgba(64,47,30,.36);
          pointer-events: none;
          clip-path: inherit;
        }

        .day1-speaker-tag {
          position: absolute;
          z-index: 2;
          left: 22px;
          top: -17px;
          min-width: 155px;
          padding: 9px 34px 9px 38px;
          border: 1px solid #74634c;
          color: #eee0c6;
          text-align: center;
          font-family: serif;
          font-weight: 700;
          letter-spacing: .12em;
          background:
            radial-gradient(circle at 18% 50%, rgba(255,255,255,.10), transparent 20%),
            linear-gradient(180deg, #171411, #2b241d);
          box-shadow:
            inset 0 0 12px rgba(255,255,255,.05),
            0 5px 14px rgba(0,0,0,.4);
          clip-path: polygon(
            5% 8%,
            21% 0,
            77% 4%,
            96% 16%,
            100% 77%,
            89% 100%,
            13% 96%,
            0 76%,
            3% 22%
          );
        }

        .day1-dialogue-menu-button {
          display: inline-flex;
          min-width: 92px;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 8px 13px;
          border: 1px solid #40352a;
          color: #2d241b;
          font-family: serif;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .08em;
          background:
            linear-gradient(180deg, rgba(255,255,255,.16), rgba(67,45,24,.08)),
            url("${UI_PAPER_TEXTURE}"),
            #d7c8aa;
          background-size: auto, 320px 320px, auto;
          box-shadow:
            inset 0 1px rgba(255,255,255,.42),
            0 2px 7px rgba(0,0,0,.28);
          clip-path: polygon(3% 3%, 97% 0, 100% 88%, 94% 100%, 4% 96%, 0 12%);
          transition:
            transform 150ms ease,
            filter 150ms ease,
            background-color 150ms ease;
        }

        .day1-dialogue-menu-button:hover:not(:disabled),
        .day1-dialogue-menu-button:focus-visible:not(:disabled) {
          transform: translateY(-1px);
          filter: brightness(1.08);
          outline: none;
        }

        .day1-dialogue-menu-button:active:not(:disabled) {
          transform: translateY(1px);
          filter: brightness(.94);
        }

        .day1-dialogue-menu-button.is-active {
          color: #f2e5ca;
          background:
            linear-gradient(180deg, rgba(255,255,255,.08), rgba(0,0,0,.10)),
            #3a3025;
        }

        .day1-dialogue-menu-button:disabled {
          cursor: not-allowed;
          opacity: .45;
        }

        .day1-memory-badge {
          color: #2d241b;
          border: 1px solid #40352a;
          background:
            linear-gradient(180deg, rgba(255,255,255,.20), rgba(71,48,26,.07)),
            url("${UI_PAPER_TEXTURE}"),
            #d8c9ab;
          background-size: auto, 280px 280px, auto;
          box-shadow:
            inset 0 1px rgba(255,255,255,.42),
            0 2px 7px rgba(0,0,0,.28);
          clip-path: polygon(4% 2%, 96% 0, 100% 86%, 94% 100%, 3% 96%, 0 12%);
        }

        .day1-memory-choice-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 8px 14px;
          border: 1px solid #6a5945;
          background: #b9ab8c;
          color: #35291e;
          font-family: serif;
          font-size: clamp(12px, 1vw, 14px);
          text-align: left;
          cursor: pointer;
          transition: filter 150ms ease, background-color 150ms ease, border-color 150ms ease;
        }

        .day1-memory-choice-card:hover {
          filter: brightness(1.08);
        }

        .day1-memory-choice-card:focus-visible {
          outline: none;
          box-shadow: 0 0 0 2px #8d7653;
        }

        .day1-memory-choice-card.is-selected {
          background: #eee3cc;
          border: 2px solid #4a3524;
          font-weight: 700;
        }
      `}</style>

      {!backgroundFailed && (
        <img
          src={DAY1_DIALOGUE_BACKGROUND}
          alt=""
          className="absolute inset-0 h-full w-full object-cover sepia saturate-50 contrast-95"
          onError={(event) => {
            console.error(
              'Day1 대화 배경 이미지 로딩 실패:',
              event.currentTarget.src,
            );
            setBackgroundFailed(true);
          }}
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-black/32 via-black/5 to-black/72" />

      {day === 1 && (
        <div className="absolute left-6 top-20 z-40 flex flex-col items-start gap-2 animate-fade-in">
          <span className="font-serif text-sm tracking-[0.3em] text-amber-200/80">
            {DAY1_DIALOGUE_SUBTITLE}
          </span>
          <div className="border border-[#6e604a] bg-[#17130f]/88 px-4 py-2 shadow-lg backdrop-blur-sm">
            <p className="text-xs font-medium tracking-wide text-[#e6d8bb]">
              <span className="mr-2 text-amber-500">▶</span>
              {DAY1_DIALOGUE_OBJECTIVE}
            </p>
          </div>
        </div>
      )}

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
              className="h-full w-full object-contain object-bottom sepia-[.15] saturate-75 drop-shadow-[0_15px_20px_rgba(0,0,0,.75)]"
              onError={(event) => {
                console.error(
                  'Day1 캐릭터 이미지 로딩 실패:',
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
        onClick={memoryPhase === 'dialogue' ? handleAdvance : undefined}
      >
        {memoryPhase === 'dialogue' && (
          <div className="day1-speaker-tag">
            {currentLine.speaker || '기록'}
          </div>
        )}

        <div className="day1-paper-panel min-h-[142px] px-9 pb-7 pt-9 md:px-12">
          {memoryPhase === 'glitch' ? (
            <div className="relative overflow-hidden py-3 text-center">
              <p
                className="font-mono text-lg font-bold tracking-[0.2em] text-red-700 mix-blend-multiply"
                style={{
                  animation:
                    'day1-memory-glitch 0.3s steps(3) infinite',
                }}
              >
                {DAY1_MEMORY_GLITCH_TEXT}
              </p>
              <p
                className="absolute inset-0 py-3 font-mono text-lg font-bold tracking-[0.2em] text-blue-900/70 mix-blend-multiply"
                style={{
                  animation:
                    'day1-memory-glitch 0.3s steps(3) infinite reverse',
                }}
              >
                {DAY1_MEMORY_GLITCH_TEXT}
              </p>
            </div>
          ) : memoryPhase === 'recorded' ? (
            <div className="text-center animate-fade-in">
              <p className="font-serif text-xl leading-relaxed text-[#2e251c]">
                {DAY1_MEMORY_RECORDED_TEXT}
              </p>
              <p className="mt-1 text-sm tracking-wide text-[#786448]">
                {DAY1_MEMORY_NOTE_LABEL}
              </p>
            </div>
          ) : memoryPhase === 'input' ? (
            <div
              className="flex flex-col gap-2 animate-fade-in"
              onClick={(event) => event.stopPropagation()}
            >
              <p className="font-serif text-[clamp(13px,1.1vw,16px)] font-bold text-[#35291e]">
                {DAY1_MEMORY_CHOICE_QUESTION}
              </p>

              <div
                role="radiogroup"
                aria-label={DAY1_MEMORY_CHOICE_QUESTION}
                className="flex flex-col gap-1.5"
              >
                {DAY1_MEMORY_CHOICES.map((choice) => {
                  const isSelected = selectedChoiceId === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedChoiceId(choice.id)}
                      className={`day1-memory-choice-card ${
                        isSelected ? 'is-selected' : ''
                      }`}
                    >
                      <span>{choice.label}</span>
                      {isSelected && (
                        <Check
                          size={16}
                          className="shrink-0 text-[#4a3524]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleConfirmChoice}
                disabled={!selectedChoiceId}
                className="self-end border border-[#3d3227] bg-[#3a3025] px-6 py-1.5 font-serif text-sm font-bold text-[#eee0c7] shadow transition hover:bg-[#4a3c2e] focus:outline-none focus:ring-2 focus:ring-[#8d7653] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {DAY1_MEMORY_CONFIRM_LABEL}
              </button>
            </div>
          ) : (
            <>
              <p className="min-h-[3.4rem] pr-16 font-serif text-[clamp(17px,1.3vw,23px)] leading-[1.7] text-[#2b2219] animate-fade-in">
                {currentLine.text}
              </p>
              <div
                className="absolute bottom-5 right-8 flex items-center gap-1 font-serif text-sm text-[#6b5a42]"
                style={{
                  animation:
                    'day1-paper-arrow 1.15s ease-in-out infinite',
                }}
              >
                클릭하여 진행 <ChevronRight size={17} />
              </div>
            </>
          )}
        </div>

        <div
          className="mt-1 flex items-center justify-between gap-3"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="day1-memory-badge flex min-w-[168px] items-center gap-2 px-4 py-2 font-serif text-sm font-bold">
            <span className="text-base">◉</span>
            기억 단편 {recordedCount}/1
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <DialogueMenuButton
              label="AUTO"
              icon={
                autoEnabled ? (
                  <Pause size={14} />
                ) : (
                  <Play size={14} />
                )
              }
              active={autoEnabled}
              disabled={memoryPhase !== 'dialogue'}
              onClick={() =>
                setAutoEnabled((previous) => !previous)
              }
            />
            <DialogueMenuButton
              label="SKIP"
              icon={<FastForward size={14} />}
              disabled={memoryPhase !== 'dialogue'}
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
            className="day1-paper-panel relative max-h-[76vh] w-full max-w-3xl overflow-y-auto px-10 py-9"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between border-b border-[#7f6b4d]/50 pb-3">
              <h2 className="font-serif text-2xl font-bold tracking-[0.15em] text-[#30261c]">
                대화 기록
              </h2>
              <button
                type="button"
                onClick={() => setLogOpen(false)}
                className="border border-[#5d4c38] bg-[#3a3025] px-4 py-1 font-serif text-sm text-[#eee0c7] hover:bg-[#4a3c2e] focus:outline-none focus:ring-2 focus:ring-[#8d7653]"
              >
                닫기
              </button>
            </div>

            <div className="space-y-5">
              {dialogueData
                .slice(0, dialogueIdx + 1)
                .map((line, index) => (
                  <div
                    key={`${line.speaker}-${index}`}
                    className="border-l-2 border-[#7c6748] pl-4"
                  >
                    <p className="mb-1 font-serif text-sm font-bold tracking-wider text-[#6d573b]">
                      {line.speaker}
                    </p>
                    <p className="font-serif leading-relaxed text-[#2d241b]">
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
