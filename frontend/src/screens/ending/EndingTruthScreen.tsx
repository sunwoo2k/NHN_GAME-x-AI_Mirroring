import React from 'react';
import {
  DAY5_ENDING_TRUTH_LINES,
  DAY5_ENDING_TRUTH_RESTART_LABEL,
  DAY5_ENDING_TRUTH_TITLE,
} from '../../data/day5';

// Same note as EndingCageScreen: staggered via CSS animation-delay, no
// setTimeout chain to leak if this screen unmounts mid-sequence.
export const EndingTruthScreen: React.FC = () => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#e9e7e6] via-[#f4f3f2] to-[#ffffff] px-10 text-center">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(0,0,0,.04),transparent_55%)]" />

    <h1
      className="relative z-10 mb-8 font-serif text-4xl font-bold tracking-[0.1em] text-[#201f22] animate-fade-in-up"
      style={{ animationDelay: '150ms', animationFillMode: 'both' }}
    >
      {DAY5_ENDING_TRUTH_TITLE}
    </h1>

    <div className="relative z-10 flex max-w-xl flex-col gap-4">
      {DAY5_ENDING_TRUTH_LINES.map((line, index) => (
        <p
          key={line}
          className="font-serif text-lg leading-relaxed text-[#3a3934] animate-fade-in-up"
          style={{
            animationDelay: `${650 + index * 650}ms`,
            animationFillMode: 'both',
          }}
        >
          {line}
        </p>
      ))}
    </div>

    <button
      type="button"
      onClick={() => window.location.reload()}
      className="relative z-10 mt-12 border border-[#201f22]/30 bg-[#201f22] px-8 py-3 font-serif text-[#f4f3f2] shadow-lg transition hover:bg-[#332f2a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#201f22]/50 animate-fade-in"
      style={{
        animationDelay: `${650 + DAY5_ENDING_TRUTH_LINES.length * 650 + 500}ms`,
        animationFillMode: 'both',
      }}
    >
      {DAY5_ENDING_TRUTH_RESTART_LABEL}
    </button>
  </div>
);
