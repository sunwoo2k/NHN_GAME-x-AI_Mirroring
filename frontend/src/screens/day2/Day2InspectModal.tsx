import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  Smartphone,
  Volume2,
  X,
} from 'lucide-react';
import type { Clue } from '../../game/types';

const DAY2_PHONE_CLOSEUP = '/assets/day2/phone-closeup.png';
const DAY2_VOICE_RECORDING_PAPER = '/assets/day2/voice-recording-paper.png';

const PLAYBACK_DURATION_MS = 1800;

type RecordView = 'phone' | 'transcript';

export const Day2InspectModal: React.FC<{
  clueId: string | null;
  clues: Clue[];
  onClose: () => void;
  onAcquire: (id: string) => void;
  day2RequiredClueComplete: boolean;
  setDay2RequiredClueComplete: (complete: boolean) => void;
}> = ({
  clueId,
  clues,
  onClose,
  onAcquire,
  day2RequiredClueComplete,
  setDay2RequiredClueComplete,
}) => {
  const [view, setView] = useState<RecordView>('phone');
  const [isPlaying, setIsPlaying] = useState(false);
  const [phoneImageFailed, setPhoneImageFailed] = useState(false);
  const [paperImageFailed, setPaperImageFailed] = useState(false);
  const playbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (playbackTimerRef.current !== null) {
        window.clearTimeout(playbackTimerRef.current);
      }
    };
  }, []);

  if (!clueId) return null;

  const clue = clues.find((item) => item.id === clueId) ?? clues[0];
  const isVoiceRecord = clueId === 'c2';

  const completeVoiceRecord = () => {
    if (!day2RequiredClueComplete) {
      setDay2RequiredClueComplete(true);
      onAcquire('c2');
    }
  };

  const handlePlay = () => {
    if (isPlaying) return;

    setIsPlaying(true);

    if (playbackTimerRef.current !== null) {
      window.clearTimeout(playbackTimerRef.current);
    }

    playbackTimerRef.current = window.setTimeout(() => {
      setIsPlaying(false);
      setView('transcript');
      completeVoiceRecord();
      playbackTimerRef.current = null;
    }, PLAYBACK_DURATION_MS);
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/84 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <style>{`
        @keyframes day2-audio-bar {
          0%, 100% { transform: scaleY(.35); }
          50% { transform: scaleY(1); }
        }

        .day2-inspect-paper {
          background-color: #d4c5a8;
          background-image:
            url('/assets/ui/paper-panel-texture.png'),
            radial-gradient(circle at 18% 14%, rgba(255,255,255,.22), transparent 24%),
            radial-gradient(circle at 82% 78%, rgba(83,58,29,.13), transparent 27%);
          background-size: 320px 320px, auto, auto;
          background-blend-mode: multiply, normal, normal;
          border: 2px solid #493a2b;
          box-shadow:
            inset 0 0 0 2px rgba(104,80,52,.18),
            inset 0 0 40px rgba(67,43,20,.14),
            0 24px 70px rgba(0,0,0,.72);
          clip-path: polygon(1% 3%, 5% 0, 24% 1%, 48% .2%, 76% 1%, 97% 0, 100% 5%, 99% 95%, 95% 100%, 70% 99%, 47% 100%, 22% 99%, 3% 100%, 0 94%);
        }

        .day2-inspect-tab {
          min-width: 110px;
          padding: 9px 22px;
          border: 1px solid #493b2e;
          background: #d2c19f;
          color: #30261c;
          font-family: serif;
          font-weight: 700;
          box-shadow: inset 0 1px rgba(255,255,255,.36), 0 3px 8px rgba(0,0,0,.26);
          transition: transform 150ms ease, filter 150ms ease;
        }

        .day2-inspect-tab:hover,
        .day2-inspect-tab:focus-visible {
          transform: translateY(-1px);
          filter: brightness(1.08);
          outline: none;
        }

        .day2-inspect-tab.is-active {
          color: #eee0c8;
          background: #3c3126;
        }
      `}</style>

      <section
        className="day2-inspect-paper relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-y-auto overflow-x-hidden custom-scrollbar"
        onClick={(event) => event.stopPropagation()}
        aria-label="Day 2 기록 조사"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="조사 화면 닫기"
          className="absolute right-5 top-5 z-40 border border-[#594734] bg-[#d7c7a8] p-2 text-[#33281e] shadow transition hover:bg-[#eadcc0] focus:outline-none focus:ring-2 focus:ring-[#8c7452]"
        >
          <X size={22} />
        </button>

        <header className="px-8 pb-3 pt-7 text-center">
          <h2 className="font-serif text-2xl font-bold tracking-[0.15em] text-[#30261d]">
            음성 기록 확인
          </h2>
          <p className="mt-1 font-serif text-sm text-[#6a5943]">
            소피가 남긴 과거의 기록
          </p>
        </header>

        <div className="mx-7 border-t border-[#806e55]/45" />

        <div className="flex min-h-0 flex-col items-center justify-start px-8 pb-8 pt-5">
          {isVoiceRecord ? (
            <>
              <div className="relative flex w-full min-h-[18rem] items-center justify-center overflow-hidden border border-[#6e5e49] bg-[#3a322a] p-4 shadow-inner">
                {view === 'phone' ? (
                  !phoneImageFailed ? (
                    <img
                      src={DAY2_PHONE_CLOSEUP}
                      alt="소피의 휴대전화"
                      className="max-h-[38vh] w-full object-contain sepia saturate-50 contrast-95"
                      onError={() => setPhoneImageFailed(true)}
                    />
                  ) : (
                    <Smartphone size={86} className="text-[#d7c9ad]" />
                  )
                ) : !paperImageFailed ? (
                  <img
                    src={DAY2_VOICE_RECORDING_PAPER}
                    alt="소피의 음성 기록 전사본"
                    className="max-h-[38vh] w-full object-contain sepia saturate-50 contrast-95"
                    onError={() => setPaperImageFailed(true)}
                  />
                ) : (
                  <div className="flex h-full w-full max-w-xl flex-col items-center justify-center bg-[#cfc0a4] px-10 text-center font-serif text-[#3c3025]">
                    <p className="text-xl leading-relaxed">
                      “오늘 노아와 처음으로 오래 이야기했다. 서로 할 말을 찾지 못해 침묵이 길어졌고, 끝내 풀지 못한 마음이 남았다.”
                    </p>
                    <p className="mt-5 text-sm tracking-[0.25em]">05.12</p>
                  </div>
                )}

                {isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/68 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-5 text-[#eee3cf]">
                      <Volume2 size={38} />
                      <div className="flex h-10 items-end gap-1.5" aria-label="음성 기록 재생 중">
                        {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                          <span
                            key={bar}
                            className="h-9 w-1.5 origin-bottom bg-[#eee3cf]"
                            style={{
                              animation: `day2-audio-bar 520ms ease-in-out ${bar * 70}ms infinite`,
                            }}
                          />
                        ))}
                      </div>
                      <p className="font-serif tracking-[0.18em]">재생 중...</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setView('phone')}
                  className={`day2-inspect-tab ${view === 'phone' ? 'is-active' : ''}`}
                >
                  휴대전화
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('transcript');
                    completeVoiceRecord();
                  }}
                  className={`day2-inspect-tab ${view === 'transcript' ? 'is-active' : ''}`}
                >
                  기록 내용
                </button>
              </div>

              <button
                type="button"
                onClick={handlePlay}
                disabled={isPlaying}
                className="mb-2 mt-4 flex shrink-0 items-center gap-2 border border-[#4b3e30] bg-[#3a3025] px-8 py-3 font-serif font-bold tracking-wide text-[#eee0c7] shadow transition hover:bg-[#4a3c2e] focus:outline-none focus:ring-2 focus:ring-[#8d7653] disabled:cursor-wait disabled:opacity-70"
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                {isPlaying ? '재생 중' : '음성 기록 재생'}
              </button>

              {view === 'transcript' && (
                <p className="mt-4 max-w-2xl text-center font-serif text-base leading-relaxed text-[#493a2c]">
                  “오늘 노아와 처음으로 오래 이야기했다. 서로 할 말을 찾지 못해 침묵이 길어졌고, 끝내 풀지 못한 마음이 남았다.”
                </p>
              )}

              <div
                className={`mt-5 flex items-center gap-2 border px-5 py-2.5 font-serif font-bold ${
                  day2RequiredClueComplete
                    ? 'border-[#6f654f] bg-[#ded2b9] text-[#2f281f]'
                    : 'border-[#86775f] bg-[#cbbd9f] text-[#5b4d3c]'
                }`}
              >
                {day2RequiredClueComplete ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <Volume2 size={20} />
                )}
                Day 2 필수 실마리 {day2RequiredClueComplete ? '1/1 완료' : '0/1'}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-5 text-center">
              <Smartphone size={80} className="text-[#6a5944]" />
              <h3 className="font-serif text-2xl font-bold text-[#30261d]">
                {clue.title}
              </h3>
              <p className="font-serif text-[#66533e]">{clue.description}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
