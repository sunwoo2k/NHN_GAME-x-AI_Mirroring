import React, { useEffect, useState } from 'react';
import type { Day5Choice } from '../../data/day5';
import {
  DAY5_CHOICE_FACE_LABEL,
  DAY5_CHOICE_STAY_LABEL,
  DAY5_SELECTION_PROMPT_TEXT,
  DAY5_SELECTION_PROMPT_TITLE,
} from '../../data/day5';

const REVEAL_DELAY_MS = 900;

export const Day5SelectionScreen: React.FC<{
  onChoice: (choice: Day5Choice) => void;
}> = ({ onChoice }) => {
  const [choicesRevealed, setChoicesRevealed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setChoicesRevealed(true),
      REVEAL_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#1c1a1e] via-[#100e11] to-[#050405] px-10 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,.05),transparent_55%)]" />

      <div className="relative z-10 flex flex-col items-center gap-3 animate-fade-in">
        <span className="font-serif text-sm tracking-[0.35em] text-neutral-500">
          {DAY5_SELECTION_PROMPT_TITLE}
        </span>
        <h2 className="max-w-lg font-serif text-2xl font-bold leading-relaxed text-[#ececee]">
          {DAY5_SELECTION_PROMPT_TEXT}
        </h2>
      </div>

      <div
        className={`relative z-10 mt-14 flex flex-col items-center gap-4 transition-opacity duration-700 sm:flex-row ${
          choicesRevealed ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={() => onChoice('stay')}
          className="min-w-[220px] border border-[#4c4a52] bg-[#c6c5ca] px-8 py-4 font-serif text-base font-bold text-[#1c1a1e] shadow-[0_10px_30px_rgba(0,0,0,.5)] transition hover:bg-[#dedde2] focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-100"
        >
          {DAY5_CHOICE_STAY_LABEL}
        </button>
        <button
          type="button"
          onClick={() => onChoice('face')}
          className="min-w-[220px] border border-[#4c4a52] bg-transparent px-8 py-4 font-serif text-base font-bold text-[#ececee] shadow-[0_10px_30px_rgba(0,0,0,.5)] transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          {DAY5_CHOICE_FACE_LABEL}
        </button>
      </div>
    </div>
  );
};
