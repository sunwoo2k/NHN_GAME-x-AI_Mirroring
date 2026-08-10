import React from 'react';
import {
  DAY5_ENDING_CAGE_FOOTER,
  DAY5_ENDING_CAGE_LINES,
  DAY5_ENDING_CAGE_RESTART_LABEL,
  DAY5_ENDING_CAGE_TITLE,
} from '../../data/day5';

// Deliberately no setTimeout-driven auto-advance here — a fixed CSS
// animation-delay per line reveals the same beats without a timer chain
// that can outlive the component (see Day 5 dialogue/glitch screens for
// why that matters: a leftover timer firing after unmount is a real class
// of bug, not a hypothetical one).
export const EndingCageScreen: React.FC = () => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#3a3226] via-[#241f1a] to-[#120f0c] px-10 text-center">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,210,140,.08),transparent_55%)]" />

    <h1
      className="relative z-10 mb-8 font-serif text-4xl font-bold tracking-[0.1em] text-amber-100 animate-fade-in-up"
      style={{ animationDelay: '150ms', animationFillMode: 'both' }}
    >
      {DAY5_ENDING_CAGE_TITLE}
    </h1>

    <div className="relative z-10 flex max-w-xl flex-col gap-4">
      {DAY5_ENDING_CAGE_LINES.map((line, index) => (
        <p
          key={line}
          className="font-serif text-lg leading-relaxed text-amber-100/80 animate-fade-in-up"
          style={{
            animationDelay: `${650 + index * 650}ms`,
            animationFillMode: 'both',
          }}
        >
          {line}
        </p>
      ))}
    </div>

    <p
      className="relative z-10 mt-10 font-mono text-xs tracking-[0.3em] text-amber-100/40 animate-fade-in"
      style={{
        animationDelay: `${650 + DAY5_ENDING_CAGE_LINES.length * 650 + 400}ms`,
        animationFillMode: 'both',
      }}
    >
      {DAY5_ENDING_CAGE_FOOTER}
    </p>

    <button
      type="button"
      onClick={() => window.location.reload()}
      className="relative z-10 mt-10 border border-amber-100/30 bg-transparent px-8 py-3 font-serif text-amber-100 shadow-lg transition hover:bg-amber-100/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/70 animate-fade-in"
      style={{
        animationDelay: `${650 + DAY5_ENDING_CAGE_LINES.length * 650 + 700}ms`,
        animationFillMode: 'both',
      }}
    >
      {DAY5_ENDING_CAGE_RESTART_LABEL}
    </button>
  </div>
);
