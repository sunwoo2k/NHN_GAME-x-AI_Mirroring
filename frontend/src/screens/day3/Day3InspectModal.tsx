import React, { useState } from 'react';
import { CheckCircle2, Circle, Image as ImageIcon, X } from 'lucide-react';
import type { Clue } from '../../game/types';
import {
  DAY3_FRAME_CONFIRMED_BANNER,
  DAY3_FRAME_NOTE_DATE,
  DAY3_FRAME_NOTE_TEXT,
  DAY3_FRAME_TITLE,
} from '../../data/day3';

const DAY3_FRAME_CLOSEUP = '/assets/day3/broken-frame-closeup.png';
const DAY3_FRAME_PHOTO = '/assets/day3/broken-frame-photo.png';
const UI_PAPER_TEXTURE = '/assets/ui/paper-panel-texture.png';

export type Day3FrameSide = 'front' | 'back' | 'note';

export const Day3InspectModal: React.FC<{
  clueId: string | null;
  clues: Clue[];
  onClose: () => void;
  onAcquire: (id: string) => void;
  day3FrameSide: Day3FrameSide;
  setDay3FrameSide: (side: Day3FrameSide) => void;
  day3RequiredClueComplete: boolean;
  setDay3RequiredClueComplete: (complete: boolean) => void;
}> = ({
  clueId,
  clues,
  onClose,
  onAcquire,
  day3FrameSide,
  setDay3FrameSide,
  day3RequiredClueComplete,
  setDay3RequiredClueComplete,
}) => {
  const [closeupFailed, setCloseupFailed] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  if (!clueId) return null;

  const clue =
    clues.find((item) => item.id === clueId) ??
    clues[0] ?? {
      id: clueId,
      title: DAY3_FRAME_TITLE,
      description: '',
      acquired: false,
    };

  const isBrokenFrame = clueId === 'c3';

  const handleViewNote = () => {
    setDay3FrameSide('note');

    if (!day3RequiredClueComplete) {
      setDay3RequiredClueComplete(true);
      onAcquire(clueId);
    }
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/84 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        className="relative flex h-[min(760px,94vh)] w-full max-w-[620px] flex-col overflow-hidden border-2 border-[#3a393f] text-[#1e1d20] shadow-[0_28px_80px_rgba(0,0,0,.78)]"
        onClick={(event) => event.stopPropagation()}
        style={{
          backgroundImage: `linear-gradient(rgba(196,197,205,.95), rgba(170,171,180,.97)), url("${UI_PAPER_TEXTURE}")`,
          backgroundSize: 'auto, 360px 360px',
          clipPath:
            'polygon(1% 3%, 5% 0, 24% 1%, 48% .2%, 76% 1%, 97% 0, 100% 5%, 99% 95%, 95% 100%, 70% 99%, 47% 100%, 22% 99%, 3% 100%, 0 94%)',
        }}
        aria-label={isBrokenFrame ? DAY3_FRAME_TITLE : '단서 확인'}
      >
        <div className="pointer-events-none absolute inset-2 border border-[#4a4952]/55" />

        <header className="relative z-20 flex items-center justify-center border-b border-[#4a4952]/50 px-14 py-5">
          <h2 className="font-serif text-2xl font-bold tracking-[0.16em]">
            {isBrokenFrame ? DAY3_FRAME_TITLE : '단서 확인'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="모달 닫기"
            className="absolute right-5 top-1/2 -translate-y-1/2 border border-[#3a393f] bg-[#c4c5cd] p-2 shadow transition hover:bg-[#dcdce4] focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-100"
          >
            <X size={21} />
          </button>
        </header>

        {isBrokenFrame && day3RequiredClueComplete && (
          <div className="absolute right-8 top-20 z-30 rotate-[-6deg] border border-[#4a4952]/70 bg-[#0e0e10]/85 px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#eceef5] shadow-lg">
            {DAY3_FRAME_CONFIRMED_BANNER}
          </div>
        )}

        <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center px-7 pb-5 pt-6">
          <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
            {isBrokenFrame ? (
              <div className="relative h-[min(390px,48vh)] w-[min(460px,82vw)]">
                {day3FrameSide === 'front' && (
                  <div className="absolute inset-[6%] flex items-center justify-center overflow-hidden border border-[#4a4952] bg-[#2c2d33] shadow-inner">
                    {!closeupFailed ? (
                      <img
                        src={DAY3_FRAME_CLOSEUP}
                        alt="깨진 액자 앞면, 유리가 금이 가 있다"
                        className="h-full w-full object-cover sepia saturate-[.35] contrast-105 brightness-[.7]"
                        onError={() => setCloseupFailed(true)}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#3a393f] text-[#c4c5cd]">
                        <ImageIcon size={56} />
                      </div>
                    )}
                  </div>
                )}

                {day3FrameSide === 'back' && (
                  <div
                    className="absolute inset-[4%] overflow-hidden border border-[#3a393f] bg-[#4e4d54] shadow-[inset_0_0_30px_rgba(10,10,12,.4),0_16px_36px_rgba(0,0,0,.42)]"
                    style={{
                      backgroundImage: `linear-gradient(rgba(78,77,84,.82), rgba(64,63,70,.88)), url("${UI_PAPER_TEXTURE}")`,
                      backgroundSize: 'auto, 250px 250px',
                    }}
                  >
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_18%,rgba(255,255,255,.08),transparent_24%),radial-gradient(circle_at_82%_76%,rgba(0,0,0,.28),transparent_30%)]" />

                    {!photoFailed ? (
                      <img
                        src={DAY3_FRAME_PHOTO}
                        alt="액자 속 사진 뒷면, 낡은 종이가 살짝 끼워져 있다"
                        className="absolute inset-x-[10%] bottom-[16%] top-[10%] w-[80%] rotate-[-2deg] object-cover opacity-90 shadow-lg sepia saturate-[.4]"
                        onError={() => setPhotoFailed(true)}
                      />
                    ) : (
                      <div className="absolute inset-x-[10%] bottom-[16%] top-[10%] flex items-center justify-center bg-[#3a393f] text-[#c4c5cd]">
                        <ImageIcon size={40} />
                      </div>
                    )}

                    <div
                      className="absolute inset-x-[6%] bottom-[3%] h-[14%] border border-[#eee3cc]/70 bg-[#d8cfb8]/90 shadow-[0_4px_10px_rgba(0,0,0,.4)]"
                      aria-hidden="true"
                    >
                      <span className="flex h-full items-center justify-center font-serif text-[11px] tracking-widest text-[#3a332a]">
                        메모 일부가 끼워져 있다
                      </span>
                    </div>
                  </div>
                )}

                {day3FrameSide === 'note' && (
                  <div
                    className="absolute inset-[3%] flex flex-col items-center justify-center gap-4 overflow-hidden border border-[#7a6f58] bg-[#d8cfb8] p-8 text-center shadow-[0_16px_36px_rgba(0,0,0,.42)]"
                    style={{
                      backgroundImage: `linear-gradient(rgba(216,207,184,.92), rgba(196,186,159,.94)), url("${UI_PAPER_TEXTURE}")`,
                      backgroundSize: 'auto, 260px 260px',
                    }}
                  >
                    <p
                      className="whitespace-pre-line font-serif text-xl leading-relaxed text-[#332c20]"
                      style={{ whiteSpace: 'pre-line' }}
                    >
                      {DAY3_FRAME_NOTE_TEXT}
                    </p>
                    <p className="font-serif text-sm tracking-[0.25em] text-[#6d5f47]">
                      {DAY3_FRAME_NOTE_DATE}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-64 w-64 items-center justify-center border-4 border-[#4a4952] bg-[#26262b] shadow-inner">
                <ImageIcon size={50} className="text-[#8f8f96]" />
              </div>
            )}
          </div>

          {isBrokenFrame && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setDay3FrameSide('front')}
                className={`min-w-24 border border-[#3a393f] px-5 py-2 font-serif font-bold shadow transition ${
                  day3FrameSide === 'front'
                    ? 'bg-[#c4c5cd] text-[#201f22]'
                    : 'bg-[#39383e] text-[#dcdce4]'
                }`}
              >
                앞면
              </button>
              <button
                type="button"
                onClick={() => setDay3FrameSide('back')}
                className={`min-w-24 border border-[#3a393f] px-5 py-2 font-serif font-bold shadow transition ${
                  day3FrameSide === 'back'
                    ? 'bg-[#c4c5cd] text-[#201f22]'
                    : 'bg-[#39383e] text-[#dcdce4]'
                }`}
              >
                뒷면
              </button>
              <button
                type="button"
                onClick={handleViewNote}
                disabled={day3FrameSide === 'front'}
                className={`min-w-24 border border-[#3a393f] px-5 py-2 font-serif font-bold shadow transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  day3FrameSide === 'note'
                    ? 'bg-[#c4c5cd] text-[#201f22]'
                    : 'bg-[#39383e] text-[#dcdce4]'
                }`}
              >
                메모 확인
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-w-24 border border-[#3a393f] bg-[#39383e] px-5 py-2 font-serif font-bold text-[#dcdce4] shadow transition hover:bg-[#45444b]"
              >
                닫기
              </button>
            </div>
          )}

          <div
            className="mt-5 flex w-full max-w-md items-center justify-center gap-2 border border-[#4a4952] px-4 py-3 font-serif text-sm font-bold shadow-inner"
            style={{
              backgroundImage: `linear-gradient(rgba(196,197,205,.9), rgba(170,171,180,.92)), url("${UI_PAPER_TEXTURE}")`,
              backgroundSize: 'auto, 240px 240px',
            }}
          >
            {day3RequiredClueComplete ? (
              <CheckCircle2 size={19} className="text-[#3a3934]" />
            ) : (
              <Circle size={19} className="text-[#57565c]" />
            )}
            <span>
              Day 3 필수 실마리 {day3RequiredClueComplete ? '1/1 완료' : '0/1'}
            </span>
          </div>

          <p className="mt-3 min-h-6 text-center font-serif text-sm text-[#4a4952]">
            {isBrokenFrame
              ? day3FrameSide === 'note'
                ? '메모를 발견했다.'
                : day3FrameSide === 'back'
                  ? '무언가 끼워져 있다. 메모를 확인해 보자.'
                  : clue.description
              : clue.description}
          </p>

          {!isBrokenFrame && (
            <button
              type="button"
              onClick={onClose}
              className="mt-4 min-w-52 border border-[#3a393f] bg-[#c4c5cd] px-7 py-3 font-serif text-base font-bold shadow-[0_4px_10px_rgba(0,0,0,.24)] transition hover:bg-[#dcdce4] focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-100"
            >
              탐색으로 돌아가기
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
