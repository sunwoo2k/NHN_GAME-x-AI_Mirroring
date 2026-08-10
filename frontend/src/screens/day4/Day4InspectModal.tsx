import React, { useState } from 'react';
import { CheckCircle2, Circle, Pill, X } from 'lucide-react';
import type { Clue } from '../../game/types';
import {
  DAY4_PRESCRIPTION_CONFIRMED_BANNER,
  DAY4_PRESCRIPTION_FRONT_TEXT,
  DAY4_PRESCRIPTION_LABEL_LINES,
  DAY4_PRESCRIPTION_REVEAL_TEXT,
  DAY4_PRESCRIPTION_TITLE,
} from '../../data/day4';

const DAY4_PRESCRIPTION_CLOSEUP = '/assets/day4/prescription-closeup.png';
const DAY4_PRESCRIPTION_LABEL_IMAGE = '/assets/day4/prescription-label.png';
const UI_PAPER_TEXTURE = '/assets/ui/paper-panel-texture.png';

export const Day4InspectModal: React.FC<{
  clueId: string | null;
  clues: Clue[];
  onClose: () => void;
  onAcquire: (id: string) => void;
  day4PrescriptionRevealed: boolean;
  setDay4PrescriptionRevealed: (revealed: boolean) => void;
  day4RequiredClueComplete: boolean;
  setDay4RequiredClueComplete: (complete: boolean) => void;
}> = ({
  clueId,
  clues,
  onClose,
  onAcquire,
  day4PrescriptionRevealed,
  setDay4PrescriptionRevealed,
  day4RequiredClueComplete,
  setDay4RequiredClueComplete,
}) => {
  const [closeupFailed, setCloseupFailed] = useState(false);
  const [labelImageFailed, setLabelImageFailed] = useState(false);

  if (!clueId) return null;

  const clue =
    clues.find((item) => item.id === clueId) ??
    clues[0] ?? {
      id: clueId,
      title: DAY4_PRESCRIPTION_TITLE,
      description: '',
      acquired: false,
    };

  const isPrescription = clueId === 'c4';

  const handleReveal = () => {
    setDay4PrescriptionRevealed(true);

    if (!day4RequiredClueComplete) {
      setDay4RequiredClueComplete(true);
      onAcquire(clueId);
    }
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/84 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        className="relative flex h-[min(760px,94vh)] w-full max-w-[620px] flex-col overflow-hidden border-2 border-[#3a2f2f] text-[#221b1a] shadow-[0_28px_80px_rgba(0,0,0,.78)]"
        onClick={(event) => event.stopPropagation()}
        style={{
          backgroundImage: `linear-gradient(rgba(202,190,190,.95), rgba(176,164,164,.97)), url("${UI_PAPER_TEXTURE}")`,
          backgroundSize: 'auto, 360px 360px',
          clipPath:
            'polygon(1% 3%, 5% 0, 24% 1%, 48% .2%, 76% 1%, 97% 0, 100% 5%, 99% 95%, 95% 100%, 70% 99%, 47% 100%, 22% 99%, 3% 100%, 0 94%)',
        }}
        aria-label={isPrescription ? DAY4_PRESCRIPTION_TITLE : '단서 확인'}
      >
        <div className="pointer-events-none absolute inset-2 border border-[#4a3f3f]/55" />

        <header className="relative z-20 flex items-center justify-center border-b border-[#4a3f3f]/50 px-14 py-5">
          <h2 className="font-serif text-2xl font-bold tracking-[0.16em]">
            {isPrescription ? DAY4_PRESCRIPTION_TITLE : '단서 확인'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="모달 닫기"
            className="absolute right-5 top-1/2 -translate-y-1/2 border border-[#3a2f2f] bg-[#c4bcbc] p-2 shadow transition hover:bg-[#dcd4d4] focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-100"
          >
            <X size={21} />
          </button>
        </header>

        {isPrescription && day4RequiredClueComplete && (
          <div className="absolute right-8 top-20 z-30 rotate-[-6deg] border border-[#4a3f3f]/70 bg-[#100d0d]/85 px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#ece5e5] shadow-lg">
            {DAY4_PRESCRIPTION_CONFIRMED_BANNER}
          </div>
        )}

        <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center px-7 pb-5 pt-6">
          <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
            {isPrescription ? (
              <div className="relative h-[min(390px,48vh)] w-[min(460px,82vw)]">
                {!day4PrescriptionRevealed ? (
                  <div className="absolute inset-[6%] flex items-center justify-center overflow-hidden border border-[#4a3f3f] bg-[#241d1e] shadow-inner">
                    {!closeupFailed ? (
                      <img
                        src={DAY4_PRESCRIPTION_CLOSEUP}
                        alt="이름이 지워진 약봉투"
                        className="h-full w-full object-cover sepia-[.2] saturate-[.4] contrast-105 brightness-[.7]"
                        onError={() => setCloseupFailed(true)}
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#332a2a] text-[#cbc0c0]">
                        <Pill size={56} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    className="absolute inset-[4%] flex flex-col items-center justify-center gap-3 overflow-hidden border border-[#3a2f2f] bg-[#d8cfb8] px-8 py-6 text-center shadow-[inset_0_0_30px_rgba(10,10,12,.24),0_16px_36px_rgba(0,0,0,.42)]"
                    style={{
                      backgroundImage: `linear-gradient(rgba(216,207,184,.92), rgba(196,186,159,.94)), url("${UI_PAPER_TEXTURE}")`,
                      backgroundSize: 'auto, 260px 260px',
                    }}
                  >
                    {!labelImageFailed ? (
                      <img
                        src={DAY4_PRESCRIPTION_LABEL_IMAGE}
                        alt="약봉투 라벨"
                        className="mb-1 max-h-[38%] w-full object-contain opacity-90"
                        onError={() => setLabelImageFailed(true)}
                      />
                    ) : null}
                    {DAY4_PRESCRIPTION_LABEL_LINES.map((line) => (
                      <p
                        key={line}
                        className="font-serif text-lg leading-relaxed text-[#332c20]"
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-64 w-64 items-center justify-center border-4 border-[#4a3f3f] bg-[#241d1e] shadow-inner">
                <Pill size={50} className="text-[#8f8686]" />
              </div>
            )}
          </div>

          {isPrescription && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setDay4PrescriptionRevealed(false)}
                className={`min-w-24 border border-[#3a2f2f] px-5 py-2 font-serif font-bold shadow transition ${
                  !day4PrescriptionRevealed
                    ? 'bg-[#c4bcbc] text-[#201f1f]'
                    : 'bg-[#38302f] text-[#dcd4d4]'
                }`}
              >
                겉면
              </button>
              <button
                type="button"
                onClick={handleReveal}
                className={`min-w-24 border border-[#3a2f2f] px-5 py-2 font-serif font-bold shadow transition ${
                  day4PrescriptionRevealed
                    ? 'bg-[#c4bcbc] text-[#201f1f]'
                    : 'bg-[#38302f] text-[#dcd4d4]'
                }`}
              >
                빛에 비춰보기
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-w-24 border border-[#3a2f2f] bg-[#38302f] px-5 py-2 font-serif font-bold text-[#dcd4d4] shadow transition hover:bg-[#453b3a]"
              >
                닫기
              </button>
            </div>
          )}

          <div
            className="mt-5 flex w-full max-w-md items-center justify-center gap-2 border border-[#4a3f3f] px-4 py-3 font-serif text-sm font-bold shadow-inner"
            style={{
              backgroundImage: `linear-gradient(rgba(202,190,190,.9), rgba(176,164,164,.92)), url("${UI_PAPER_TEXTURE}")`,
              backgroundSize: 'auto, 240px 240px',
            }}
          >
            {day4RequiredClueComplete ? (
              <CheckCircle2 size={19} className="text-[#3a3434]" />
            ) : (
              <Circle size={19} className="text-[#57565c]" />
            )}
            <span>
              Day 4 필수 실마리 {day4RequiredClueComplete ? '1/1 완료' : '0/1'}
            </span>
          </div>

          <p className="mt-3 min-h-6 text-center font-serif text-sm text-[#4a3f3f]">
            {isPrescription
              ? day4PrescriptionRevealed
                ? DAY4_PRESCRIPTION_REVEAL_TEXT
                : DAY4_PRESCRIPTION_FRONT_TEXT
              : clue.description}
          </p>

          {!isPrescription && (
            <button
              type="button"
              onClick={onClose}
              className="mt-4 min-w-52 border border-[#3a2f2f] bg-[#c4bcbc] px-7 py-3 font-serif text-base font-bold shadow-[0_4px_10px_rgba(0,0,0,.24)] transition hover:bg-[#dcd4d4] focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-100"
            >
              탐색으로 돌아가기
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
