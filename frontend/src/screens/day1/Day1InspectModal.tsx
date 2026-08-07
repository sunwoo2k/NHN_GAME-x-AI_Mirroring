import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Image as ImageIcon,
  Search,
  X,
} from 'lucide-react';
import type { Clue } from '../../game/types';
import { DAY1_CLUE_CONFIRMED_BANNER } from '../../data/day1';

const DAY1_FIRST_DAY_PHOTO = '/assets/day1/first-day-photo.png';
const UI_PAPER_TEXTURE = '/assets/ui/paper-panel-texture.png';
const UI_POLAROID_FRAME = '/assets/ui/polaroid-frame.png';
const UI_COMPLETE_STAMP = '/assets/ui/complete-stamp.png';

export const Day1InspectModal: React.FC<{
  clueId: string | null;
  clues: Clue[];
  onClose: () => void;
  onAcquire: (id: string) => void;
  day1PhotoFlipped: boolean;
  setDay1PhotoFlipped: (flipped: boolean) => void;
  day1RequiredClueComplete: boolean;
  setDay1RequiredClueComplete: (complete: boolean) => void;
  onNextDay?: () => void;
}> = ({
  clueId,
  clues,
  onClose,
  onAcquire,
  day1PhotoFlipped,
  setDay1PhotoFlipped,
  day1RequiredClueComplete,
  setDay1RequiredClueComplete,
  onNextDay,
}) => {
  const [photoImageFailed, setPhotoImageFailed] = useState(false);
  const [frameFailed, setFrameFailed] = useState(false);
  const [stampFailed, setStampFailed] = useState(false);

  if (!clueId) return null;

  const clue =
    clues.find((item) => item.id === clueId) ??
    clues[0] ?? {
      id: clueId,
      title: '알 수 없는 단서',
      description: '정보를 불러오지 못했습니다.',
      acquired: false,
    };

  const isDay1Photo = clueId === 'c1';

  const handleFlip = (side: 'front' | 'back') => {
    const flipped = side === 'back';
    setDay1PhotoFlipped(flipped);

    if (flipped && !day1RequiredClueComplete) {
      setDay1RequiredClueComplete(true);
      onAcquire(clueId);
    }
  };

  const handlePrimaryAction = () => {
    if (day1RequiredClueComplete && onNextDay) {
      onNextDay();
      return;
    }

    onClose();
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/82 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        className="relative flex h-[min(760px,94vh)] w-full max-w-[620px] flex-col overflow-hidden border-2 border-[#4e4031] text-[#30271f] shadow-[0_28px_80px_rgba(0,0,0,.78)]"
        onClick={(event) => event.stopPropagation()}
        style={{
          backgroundImage: `linear-gradient(rgba(218,207,183,.95), rgba(199,184,153,.97)), url("${UI_PAPER_TEXTURE}")`,
          backgroundSize: 'auto, 360px 360px',
          clipPath:
            'polygon(1% 3%, 5% 0, 24% 1%, 48% .2%, 76% 1%, 97% 0, 100% 5%, 99% 95%, 95% 100%, 70% 99%, 47% 100%, 22% 99%, 3% 100%, 0 94%)',
        }}
        aria-label={isDay1Photo ? '사진 확인' : '단서 확인'}
      >
        <div className="pointer-events-none absolute inset-2 border border-[#6a5945]/55" />

        <header className="relative z-20 flex items-center justify-center border-b border-[#76634b]/50 px-14 py-5">
          <h2 className="font-serif text-2xl font-bold tracking-[0.18em]">
            {isDay1Photo ? '사진 확인' : '단서 확인'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="모달 닫기"
            className="absolute right-5 top-1/2 -translate-y-1/2 border border-[#5c4c39] bg-[#d7c6a7] p-2 shadow transition hover:bg-[#ebdec3] focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-100"
          >
            <X size={21} />
          </button>
        </header>

        {isDay1Photo && day1RequiredClueComplete && !stampFailed && (
          <img
            src={UI_COMPLETE_STAMP}
            alt={DAY1_CLUE_CONFIRMED_BANNER}
            className="pointer-events-none absolute right-10 top-20 z-30 h-20 w-20 rotate-[-8deg] object-contain opacity-75 mix-blend-multiply"
            onError={() => setStampFailed(true)}
          />
        )}

        <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center px-7 pb-5 pt-6">
          <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
            {isDay1Photo ? (
              <div className="relative h-[min(390px,48vh)] w-[min(460px,82vw)]">
                {!day1PhotoFlipped ? (
                  <>
                    <div className="absolute inset-[8%] flex items-center justify-center overflow-hidden bg-[#b2a68e] shadow-inner">
                      {!photoImageFailed ? (
                        <img
                          src={DAY1_FIRST_DAY_PHOTO}
                          alt="우리의 첫 날 폴라로이드 사진"
                          className="h-full w-full object-cover sepia saturate-50 contrast-95"
                          onError={() => setPhotoImageFailed(true)}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#777063] text-[#ddd0b8]">
                          <ImageIcon size={58} />
                        </div>
                      )}
                    </div>

                    {!frameFailed && (
                      <img
                        src={UI_POLAROID_FRAME}
                        alt=""
                        className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-95"
                        onError={() => setFrameFailed(true)}
                      />
                    )}

                    {frameFailed && (
                      <div className="pointer-events-none absolute inset-0 border-[14px] border-[#d5c8b0] shadow-[0_12px_28px_rgba(0,0,0,.35)]" />
                    )}
                  </>
                ) : (
                  <div
                    className="absolute inset-[3%] overflow-hidden border border-[#554b3f] bg-[#6f685c] shadow-[inset_0_0_30px_rgba(25,20,16,.35),0_16px_36px_rgba(0,0,0,.42)]"
                    style={{
                      backgroundImage: `linear-gradient(rgba(102,95,83,.80), rgba(89,82,72,.86)), url("${UI_PAPER_TEXTURE}")`,
                      backgroundSize: 'auto, 250px 250px',
                    }}
                  >
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_18%,rgba(255,255,255,.10),transparent_24%),radial-gradient(circle_at_82%_76%,rgba(30,24,18,.20),transparent_30%)]" />

                    <div
                      className="absolute inset-x-[8%] bottom-[13%] top-[9%] -rotate-[3deg] overflow-hidden border border-[#4b4237] bg-[#b4aa96] shadow-[0_12px_26px_rgba(0,0,0,.42),inset_0_0_24px_rgba(65,52,39,.22)]"
                      style={{
                        backgroundImage: `linear-gradient(rgba(180,170,150,.90), rgba(166,155,136,.94)), url("${UI_PAPER_TEXTURE}")`,
                        backgroundSize: 'auto, 220px 220px',
                      }}
                    >
                      <div className="pointer-events-none absolute inset-[4px] border border-[#776d5e]/55" />
                      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_25%,rgba(255,255,255,.12),transparent_22%),radial-gradient(circle_at_75%_70%,rgba(65,48,34,.14),transparent_28%)]" />

                      <span
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[1deg] whitespace-nowrap text-[clamp(38px,5.6vw,58px)] italic tracking-[0.08em] text-[#302a24]"
                        style={{
                          fontFamily: '"Segoe Print", "Bradley Hand", "Nanum Pen Script", cursive',
                          textShadow: '0 1px 0 rgba(255,255,255,.16), 0 0 1px rgba(20,16,12,.45)',
                        }}
                      >
                        05.12
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-64 w-64 items-center justify-center border-4 border-[#75634a] bg-[#3b3229] shadow-inner">
                <Search size={50} className="text-[#c4b393]" />
              </div>
            )}
          </div>

          {isDay1Photo && (
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => handleFlip('front')}
                className={`min-w-24 border border-[#554838] px-5 py-2 font-serif font-bold shadow transition ${
                  !day1PhotoFlipped
                    ? 'bg-[#d9c8a7] text-[#2f271f]'
                    : 'bg-[#4a4034] text-[#e8dcc5]'
                }`}
              >
                앞면
              </button>
              <button
                type="button"
                onClick={() => handleFlip('back')}
                className={`min-w-24 border border-[#554838] px-5 py-2 font-serif font-bold shadow transition ${
                  day1PhotoFlipped
                    ? 'bg-[#d9c8a7] text-[#2f271f]'
                    : 'bg-[#4a4034] text-[#e8dcc5]'
                }`}
              >
                뒷면
              </button>
            </div>
          )}

          <div
            className="mt-5 flex w-full max-w-md items-center justify-center gap-2 border border-[#6d5b45] px-4 py-3 font-serif text-sm font-bold shadow-inner"
            style={{
              backgroundImage: `linear-gradient(rgba(224,213,192,.9), rgba(205,191,165,.92)), url("${UI_PAPER_TEXTURE}")`,
              backgroundSize: 'auto, 240px 240px',
            }}
          >
            {day1RequiredClueComplete ? (
              <CheckCircle2 size={19} className="text-[#4c4a38]" />
            ) : (
              <Circle size={19} className="text-[#6d6557]" />
            )}
            <span>
              Day 1 필수 실마리 {day1RequiredClueComplete ? '1/1 완료' : '0/1'}
            </span>
          </div>

          <p className="mt-3 min-h-6 text-center font-serif text-sm text-[#65533f]">
            {isDay1Photo
              ? day1PhotoFlipped
                ? '우리가 처음 만난 날. 누군가 서둘러 날짜를 적어 두었다.'
                : clue.description
              : clue.description}
          </p>

          <button
            type="button"
            onClick={handlePrimaryAction}
            className="mt-4 min-w-52 border border-[#534533] bg-[#d7c5a3] px-7 py-3 font-serif text-base font-bold shadow-[0_4px_10px_rgba(0,0,0,.24)] transition hover:bg-[#eadabd] focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-100"
          >
            {day1RequiredClueComplete && onNextDay
              ? 'Day 2 이동'
              : '탐색으로 돌아가기'}
          </button>
        </div>
      </section>
    </div>
  );
};