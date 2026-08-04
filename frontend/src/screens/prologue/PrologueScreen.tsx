import React, { useEffect, useRef, useState } from 'react';
import { PROLOGUE_SCENES } from '../../data/opening';

interface PrologueScreenProps {
  onComplete: () => void;
}

export const PrologueScreen: React.FC<PrologueScreenProps> = ({
  onComplete,
}) => {
  const [step, setStep] = useState(0);
  const [isEnding, setIsEnding] = useState(false);
  const completionTimerRef = useRef<number | null>(null);

  const scene = PROLOGUE_SCENES[step];

  // opening.ts의 image가 null이어도 실제 파일명으로 연결
  const fallbackImageSrc =
    `/assets/opening/prologue-${String(step + 1).padStart(2, '0')}.png`;

  const imageSrc = scene?.image || fallbackImageSrc;

  useEffect(() => {
    return () => {
      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
      }
    };
  }, []);

  const handleNext = () => {
    if (isEnding) return;

    if (step < PROLOGUE_SCENES.length - 1) {
      setStep((currentStep) => currentStep + 1);
      return;
    }

    // 마지막 이미지까지 보여준 뒤 클릭하면 암전 후 Day 1 이동
    setIsEnding(true);

    completionTimerRef.current = window.setTimeout(() => {
      onComplete();
    }, 900);
  };

  return (
    <section
      className="relative h-full w-full overflow-hidden bg-black"
      onClick={handleNext}
      aria-label={`프롤로그 장면 ${step + 1}`}
    >
      {/* 실제 프롤로그 이미지 */}
      <img
        key={imageSrc}
        src={imageSrc}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          animation: 'fade-in 600ms ease-out',
        }}
        onError={(event) => {
          console.error(
            '프롤로그 이미지 로딩 실패:',
            event.currentTarget.src,
          );
        }}
      />

      {/* 이미지 위 분위기 보정 */}
      <div className="pointer-events-none absolute inset-0 bg-black/15" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/5 to-black/25" />

      {/* 장면 자막 */}
      {!isEnding && scene?.text && (
        <div className="absolute inset-x-0 bottom-[12%] z-20 px-8 text-center">
          <p className="font-serif text-xl leading-relaxed text-neutral-100 drop-shadow-[0_2px_8px_rgba(0,0,0,1)] md:text-2xl">
            {scene.text}
          </p>
        </div>
      )}

      {/* 다음 버튼 */}
      {!isEnding && (
        <button
          type="button"
          className="absolute bottom-8 right-8 z-30 min-h-11 min-w-24 border border-white/30 bg-black/55 px-5 py-2 text-sm tracking-widest text-white backdrop-blur-sm transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white/60"
          onClick={(event) => {
            event.stopPropagation();
            handleNext();
          }}
          aria-label={
            step === PROLOGUE_SCENES.length - 1
              ? '프롤로그 종료'
              : '다음 장면'
          }
        >
          {step === PROLOGUE_SCENES.length - 1 ? '계속' : '다음'}
        </button>
      )}

      {/* 마지막 장면 종료 암전 */}
      <div
        className={`pointer-events-none absolute inset-0 z-50 bg-black transition-opacity duration-700 ${
          isEnding ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </section>
  );
};