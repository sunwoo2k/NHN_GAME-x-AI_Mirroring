import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  DAY2_DIALOGUE_OBJECTIVE,
  DAY2_DIALOGUE_SUBTITLE,
  DAY2_MEMORY_CHOICES,
  DAY2_MEMORY_CHOICE_QUESTION,
  DAY2_MEMORY_CONFIRM_LABEL,
  DAY2_MEMORY_RECORDED_TEXT,
} from '../../data/day2';

type MemoryPhase = 'dialogue' | 'input' | 'recorded';

const AUTO_ADVANCE_DURATION_MS = 2200;
const MEMORY_RECORDED_DURATION_MS = 700;
const DAY2_DIALOGUE_BACKGROUND = '/assets/day2/living-room-background.png';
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
    className={`day2-dialogue-menu-button ${active ? 'is-active' : ''}`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export const Day2DialogueScreen: React.FC<{
  dialogueData: DialogueLine[];
  onNextScreen: (screen: ScreenName) => void;
  selectedMemoryId: string | null;
  onSelectMemory: (id: string) => void;
}> = ({
  dialogueData,
  onNextScreen,
  selectedMemoryId,
  onSelectMemory,
}) => {
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [memoryPhase, setMemoryPhase] =
    useState<MemoryPhase>('dialogue');
  const [selectedChoiceId, setSelectedChoiceId] = useState<
    (typeof DAY2_MEMORY_CHOICES)[number]['id'] | null
  >(
    selectedMemoryId as
      | (typeof DAY2_MEMORY_CHOICES)[number]['id']
      | null,
  );
  const [backgroundFailed, setBackgroundFailed] = useState(false);
  const [sophiePortraitFailed, setSophiePortraitFailed] = useState(false);
  const [noahPortraitFailed, setNoahPortraitFailed] = useState(false);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const memorySubmittedRef = useRef(false);

  const currentLine = dialogueData[dialogueIdx] ?? {
    speaker: '',
    text: '',
  };
  const isMemoryPrompt =
    dialogueIdx === dialogueData.length - 1 && !selectedMemoryId;

  const handleAdvance = useCallback(() => {
    if (
      logOpen ||
      memoryPhase !== 'dialogue' ||
      dialogueData.length === 0
    ) {
      return;
    }

    if (isMemoryPrompt) {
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
    isMemoryPrompt,
    logOpen,
    memoryPhase,
    onNextScreen,
  ]);

  const handleConfirmChoice = () => {
    if (memorySubmittedRef.current || !selectedChoiceId) return;

    const choice = DAY2_MEMORY_CHOICES.find(
      (item) => item.id === selectedChoiceId,
    );
    if (!choice) return;

    memorySubmittedRef.current = true;
    setAutoEnabled(false);
    onSelectMemory(choice.id);
    setMemoryPhase('recorded');
  };

  const handleSkip = () => {
    if (dialogueData.length === 0 || memoryPhase !== 'dialogue') return;

    setAutoEnabled(false);
    setDialogueIdx(dialogueData.length - 1);
  };

  useEffect(() => {
    if (!autoEnabled || logOpen || memoryPhase !== 'dialogue') return;

    const timer = window.setTimeout(
      handleAdvance,
      AUTO_ADVANCE_DURATION_MS,
    );

    return () => window.clearTimeout(timer);
  }, [autoEnabled, dialogueIdx, handleAdvance, logOpen, memoryPhase]);

  useEffect(() => {
    if (memoryPhase !== 'recorded') return;

    const timer = window.setTimeout(() => {
      onNextScreen('Exploration');
    }, MEMORY_RECORDED_DURATION_MS);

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

  const portraitAlign = currentLine.speaker === '노아' ? 'left' : 'right';

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#40382e] via-[#28221d] to-[#15110e]">
      <style>{`
        @keyframes day2-paper-arrow {
          0%, 100% { transform: translateX(0); opacity: .58; }
          50% { transform: translateX(4px); opacity: 1; }
        }

        .day2-paper-panel {
          position: relative;
          color: #2d241a;
          border: 2px solid #33291f;
          background-color: rgba(220, 207, 179, 0.97);
          background-image:
            url('/assets/ui/paper-panel-texture.png'),
            radial-gradient(circle at 14% 18%, rgba(255,255,255,.26), transparent 22%),
            radial-gradient(circle at 83% 72%, rgba(67,43,21,.10), transparent 26%);
          background-size: cover, auto, auto;
          background-blend-mode: multiply, normal, normal;
          box-shadow:
            inset 0 0 0 2px rgba(98,75,49,.22),
            inset 0 0 32px rgba(79,52,27,.16),
            0 12px 40px rgba(0,0,0,.58);
          clip-path: polygon(
            0.5% 3%, 4% 0.5%, 18% 1.4%, 34% 0.4%, 55% 1.2%,
            72% 0.2%, 94% 1.1%, 99.5% 4%, 99% 93%, 96% 99%,
            74% 98.5%, 52% 99.4%, 31% 98.4%, 5% 99%, 0.3% 95%
          );
        }

        .day2-paper-panel::before {
          content: "";
          position: absolute;
          inset: 7px;
          border: 1px solid rgba(64,47,30,.36);
          pointer-events: none;
          clip-path: inherit;
        }

        .day2-speaker-tag {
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
          clip-path: polygon(5% 8%, 21% 0, 77% 4%, 96% 16%, 100% 77%, 89% 100%, 13% 96%, 0 76%, 3% 22%);
        }

        .day2-dialogue-menu-button {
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
            #d7c8aa;
          box-shadow:
            inset 0 1px rgba(255,255,255,.42),
            0 2px 7px rgba(0,0,0,.28);
          clip-path: polygon(3% 3%, 97% 0, 100% 88%, 94% 100%, 4% 96%, 0 12%);
          transition: transform 150ms ease, filter 150ms ease;
        }

        .day2-dialogue-menu-button:hover:not(:disabled),
        .day2-dialogue-menu-button:focus-visible:not(:disabled) {
          transform: translateY(-1px);
          filter: brightness(1.08);
          outline: none;
        }

        .day2-dialogue-menu-button:active:not(:disabled) {
          transform: translateY(1px);
          filter: brightness(.94);
        }

        .day2-dialogue-menu-button.is-active {
          color: #f2e5ca;
          background:
            linear-gradient(180deg, rgba(255,255,255,.08), rgba(0,0,0,.10)),
            #3a3025;
        }

        .day2-dialogue-menu-button:disabled {
          cursor: not-allowed;
          opacity: .45;
        }

        .day2-memory-choice-card {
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
          line-height: 1.45;
          text-align: left;
          cursor: pointer;
          transition: filter 150ms ease, background-color 150ms ease, border-color 150ms ease;
        }

        .day2-memory-choice-card:hover {
          filter: brightness(1.08);
        }

        .day2-memory-choice-card:focus-visible {
          outline: none;
          box-shadow: 0 0 0 2px #8d7653;
        }

        .day2-memory-choice-card.is-selected {
          border: 2px solid #4a3524;
          background: #eee3cc;
          font-weight: 700;
        }
      `}</style>

      {!backgroundFailed ? (
        <img
          src={DAY2_DIALOGUE_BACKGROUND}
          alt=""
          className="absolute inset-0 h-full w-full object-cover sepia saturate-50 contrast-95"
          onError={(event) => {
            console.error(
              'Day2 대화 배경 이미지 로딩 실패:',
              event.currentTarget.src,
            );
            setBackgroundFailed(true);
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#514536] via-[#2f271f] to-[#17120f]" />
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/5 to-black/74" />

      <div className="absolute left-6 top-20 z-40 flex flex-col items-start gap-2 animate-fade-in">
        <span className="font-serif text-sm tracking-[0.3em] text-[#e2d3b7]/85">
          {DAY2_DIALOGUE_SUBTITLE}
        </span>
        <div className="border border-[#6e604a] bg-[#17130f]/88 px-4 py-2 shadow-lg backdrop-blur-sm">
          <p className="text-xs font-medium tracking-wide text-[#e6d8bb]">
            <span className="mr-2 text-[#d5c5a6]">▶</span>
            {DAY2_DIALOGUE_OBJECTIVE}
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
              className="h-full w-full object-contain object-bottom sepia-[.15] saturate-75 drop-shadow-[0_15px_20px_rgba(0,0,0,.75)]"
              onError={(event) => {
                console.error(
                  'Day2 캐릭터 이미지 로딩 실패:',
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
          <div className="day2-speaker-tag">
            {currentLine.speaker || '기록'}
          </div>
        )}

        <div className="day2-paper-panel min-h-[142px] px-9 pb-7 pt-9 md:px-12">
          {memoryPhase === 'recorded' ? (
            <div className="py-3 text-center animate-fade-in">
              <p className="font-serif text-xl leading-relaxed text-[#2e251c]">
                {DAY2_MEMORY_RECORDED_TEXT}
              </p>
              <p className="mt-1 text-sm tracking-wide text-[#786448]">
                기억 노트 ②
              </p>
            </div>
          ) : memoryPhase === 'input' ? (
            <div
              className="flex flex-col gap-2 animate-fade-in"
              onClick={(event) => event.stopPropagation()}
            >
              <p className="font-serif text-[clamp(13px,1.1vw,16px)] font-bold text-[#35291e]">
                {DAY2_MEMORY_CHOICE_QUESTION}
              </p>

              <div
                role="radiogroup"
                aria-label={DAY2_MEMORY_CHOICE_QUESTION}
                className="flex flex-col gap-1.5"
              >
                {DAY2_MEMORY_CHOICES.map((choice) => {
                  const isSelected = selectedChoiceId === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedChoiceId(choice.id)}
                      className={`day2-memory-choice-card ${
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
                {DAY2_MEMORY_CONFIRM_LABEL}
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
                  animation: 'day2-paper-arrow 1.15s ease-in-out infinite',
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
            icon={
              autoEnabled ? <Pause size={14} /> : <Play size={14} />
            }
            active={autoEnabled}
            disabled={memoryPhase !== 'dialogue'}
            onClick={() => setAutoEnabled((previous) => !previous)}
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

      {logOpen && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/78 p-8 backdrop-blur-sm"
          onClick={() => setLogOpen(false)}
        >
          <div
            className="day2-paper-panel relative max-h-[76vh] w-full max-w-3xl overflow-y-auto px-10 py-9"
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
                    <p className="font-serif leading-relaxed text-[#30261d]">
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
