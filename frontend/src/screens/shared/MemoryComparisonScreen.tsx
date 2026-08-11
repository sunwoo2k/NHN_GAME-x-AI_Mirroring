import React, { useEffect, useRef, useState } from 'react';
import { Check, GitCompareArrows, ScanLine } from 'lucide-react';
import type { MemoryCorrectionDecision } from '../../game/types';

const RESOLUTION_DURATION_MS = 720;

export const MemoryComparisonScreen: React.FC<{
  originalText: string;
  distortedText: string;
  onResolve: (decision: MemoryCorrectionDecision) => void;
  recordLabel?: string;
  evidenceLabel?: string;
  evidenceText?: string;
  correctHoldMs?: number;
}> = ({
  originalText,
  distortedText,
  onResolve,
  recordLabel = 'MEMORY RECORD 01',
  evidenceLabel,
  evidenceText,
  correctHoldMs = 0,
}) => {
  const [pendingDecision, setPendingDecision] =
    useState<MemoryCorrectionDecision | null>(null);
  const [holdingCorrect, setHoldingCorrect] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!pendingDecision) return;

    const timer = window.setTimeout(() => {
      onResolve(pendingDecision);
    }, RESOLUTION_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [onResolve, pendingDecision]);

  const choose = (decision: MemoryCorrectionDecision) => {
    if (pendingDecision) return;
    setPendingDecision(decision);
  };

  const cancelCorrectHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldingCorrect(false);
  };

  const startCorrectHold = () => {
    if (pendingDecision || holdTimerRef.current !== null) return;

    if (correctHoldMs <= 0) {
      choose('corrected');
      return;
    }

    setHoldingCorrect(true);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setHoldingCorrect(false);
      choose('corrected');
    }, correctHoldMs);
  };

  useEffect(
    () => () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    },
    [],
  );

  return (
    <div
      className="absolute inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[#08090c]/95 p-[clamp(18px,3vw,44px)] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="memory-comparison-title"
    >
      <style>{`
        @keyframes memory-comparison-enter {
          from { opacity: 0; transform: scale(.985); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes memory-comparison-scan {
          from { transform: translateY(-120%); }
          to { transform: translateY(560%); }
        }

        @keyframes memory-comparison-drift {
          0%, 100% { transform: translate(0, 0); }
          25% { transform: translate(-1px, 0); }
          50% { transform: translate(1px, 1px); }
          75% { transform: translate(0, -1px); }
        }

        @keyframes memory-comparison-stamp {
          from { opacity: 0; transform: translate(-50%, -50%) rotate(-10deg) scale(1.45); }
          to { opacity: 1; transform: translate(-50%, -50%) rotate(-6deg) scale(1); }
        }

        @keyframes memory-correction-hold {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }

        .memory-comparison-panel {
          animation: memory-comparison-enter 260ms ease-out both;
          background:
            linear-gradient(rgba(25, 25, 29, .93), rgba(12, 13, 16, .97)),
            url('/assets/ui/paper-panel-texture.png');
          background-size: auto, 360px 360px;
        }

        .memory-comparison-distorted {
          animation: memory-comparison-drift 700ms steps(2) infinite;
        }

        .memory-comparison-distorted::before,
        .memory-comparison-distorted::after {
          content: '';
          position: absolute;
          left: 6%;
          right: 6%;
          height: 1px;
          pointer-events: none;
        }

        .memory-comparison-distorted::before {
          top: 34%;
          background: rgba(192, 52, 45, .7);
          box-shadow: 4px 8px 0 rgba(21, 149, 157, .42);
        }

        .memory-comparison-distorted::after {
          top: 68%;
          background: rgba(24, 151, 161, .58);
          box-shadow: -5px -7px 0 rgba(178, 48, 43, .35);
        }

        .memory-comparison-scanline {
          animation: memory-comparison-scan 2.8s linear infinite;
        }

        .memory-comparison-stamp {
          animation: memory-comparison-stamp 260ms cubic-bezier(.2,.9,.25,1.2) both;
        }
      `}</style>

      <section
        className="memory-comparison-panel relative flex h-full max-h-[700px] w-full max-w-6xl flex-col overflow-hidden border border-[#53545c] px-[clamp(20px,3vw,48px)] pb-[clamp(20px,3vh,36px)] pt-[clamp(24px,4vh,48px)] shadow-[0_24px_90px_rgba(0,0,0,.82)]"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/40 to-transparent" />
        <div className="memory-comparison-scanline pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-cyan-200/[.045] to-transparent" />

        <header className="relative z-10 text-center">
          <div className="mb-2 flex items-center justify-center gap-2 text-[#92949e]">
            <ScanLine size={17} />
            <span className="font-mono text-[11px] tracking-[0.28em]">
              {recordLabel}
            </span>
          </div>
          <h2
            id="memory-comparison-title"
            className="font-serif text-[clamp(24px,3vw,42px)] font-bold tracking-[0.12em] text-[#e8e6df]"
          >
            기억 대조 기록
          </h2>
          <p className="mt-2 font-serif text-[clamp(12px,1.1vw,15px)] text-[#a9a8a3]">
            같은 장면이 서로 다르게 남아 있다.
          </p>
        </header>

        <div className="relative z-10 my-[clamp(16px,3vh,30px)] grid min-h-0 flex-1 grid-cols-[1fr_auto_1fr] items-stretch gap-[clamp(10px,2vw,24px)]">
          <article
            className={`relative flex min-h-0 flex-col border border-[#6a6153] bg-[#d6cab1] p-[clamp(16px,2vw,28px)] text-[#2c261f] shadow-[0_12px_28px_rgba(0,0,0,.36)] transition duration-300 ${
              pendingDecision === 'accepted'
                ? 'translate-x-[10%] opacity-35'
                : ''
            }`}
          >
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#756957]">
              ORIGINAL / NOAH
            </span>
            <h3 className="mt-2 border-b border-[#776c5b]/45 pb-3 font-serif text-[clamp(15px,1.4vw,20px)] font-bold tracking-[0.08em]">
              내가 기록한 기억
            </h3>
            <p className="my-auto py-4 font-serif text-[clamp(15px,1.4vw,21px)] leading-[1.75]">
              {originalText}
            </p>

            {pendingDecision === 'corrected' && (
              <div className="memory-comparison-stamp absolute left-1/2 top-1/2 border-[3px] border-[#7a2724] px-5 py-2 font-serif text-[clamp(16px,2vw,28px)] font-black tracking-[0.18em] text-[#7a2724]">
                기억 고정
              </div>
            )}
          </article>

          <div className="flex items-center justify-center text-[#777983]">
            <GitCompareArrows size={26} aria-hidden="true" />
          </div>

          <article
            className={`memory-comparison-distorted relative flex min-h-0 flex-col overflow-hidden border border-[#52545c] bg-[#c8c9ce] p-[clamp(16px,2vw,28px)] text-[#202126] shadow-[0_12px_28px_rgba(0,0,0,.42)] transition duration-300 ${
              pendingDecision === 'corrected'
                ? 'scale-[.985] opacity-30 blur-[1px]'
                : pendingDecision === 'accepted'
                  ? '-translate-x-[10%] scale-[1.025]'
                  : ''
            }`}
          >
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#656771]">
              RECONSTRUCTED / SOPHIE
            </span>
            <h3 className="mt-2 border-b border-[#686a72]/45 pb-3 font-serif text-[clamp(15px,1.4vw,20px)] font-bold tracking-[0.08em]">
              소피가 기억하는 장면
            </h3>
            <p className="relative z-10 my-auto py-4 font-serif text-[clamp(15px,1.4vw,21px)] leading-[1.75]">
              {distortedText}
            </p>
          </article>
        </div>

        {evidenceText && (
          <aside className="relative z-10 mb-4 border border-[#5f5a50] bg-[#bdb4a3] px-5 py-3 text-[#29251f] shadow-[0_8px_20px_rgba(0,0,0,.28)]">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#686157]">
              {evidenceLabel ?? 'EVIDENCE'}
            </span>
            <p className="mt-1 font-serif text-[clamp(12px,1.1vw,16px)] leading-relaxed">
              {evidenceText}
            </p>
          </aside>
        )}

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={pendingDecision !== null}
            onPointerDown={startCorrectHold}
            onPointerUp={cancelCorrectHold}
            onPointerLeave={cancelCorrectHold}
            onPointerCancel={cancelCorrectHold}
            onKeyDown={(event) => {
              if (correctHoldMs <= 0) return;
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                startCorrectHold();
              }
            }}
            onKeyUp={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                cancelCorrectHold();
              }
            }}
            onClick={() => {
              if (correctHoldMs <= 0) choose('corrected');
            }}
            className="relative flex min-w-[250px] touch-none items-center justify-center gap-2 overflow-hidden border border-[#897b67] bg-[#d5c7aa] px-6 py-3 font-serif text-sm font-bold tracking-[0.04em] text-[#2e271f] shadow transition hover:bg-[#eadfc8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d8c8aa] disabled:cursor-wait disabled:opacity-55"
          >
            {holdingCorrect && correctHoldMs > 0 && (
              <span
                className="absolute inset-y-0 left-0 bg-[#8f8068]/35"
                style={{
                  width: '100%',
                  transformOrigin: 'left',
                  animation: `memory-correction-hold ${correctHoldMs}ms linear both`,
                }}
              />
            )}
            <Check size={17} className="relative z-10" />
            <span className="relative z-10">
              {correctHoldMs > 0
                ? '1초간 눌러 내 기억을 고정한다'
                : '아니야. 내 기억은 이쪽이야'}
            </span>
          </button>
          <button
            type="button"
            disabled={pendingDecision !== null}
            onClick={() => choose('accepted')}
            className="min-w-[190px] border border-[#4d4f58] bg-[#202126] px-6 py-3 font-serif text-sm font-bold tracking-[0.04em] text-[#c7c8ce] shadow transition hover:bg-[#2b2c32] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#777983] disabled:cursor-wait disabled:opacity-55"
          >
            그냥 넘어간다
          </button>
        </div>
      </section>
    </div>
  );
};
