import React, { useState } from 'react';
import { PROLOGUE_SCENES } from '../../data/opening';

export const PrologueScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const scene = PROLOGUE_SCENES[step];

  const handleNext = () => {
    if (step < PROLOGUE_SCENES.length - 1) setStep(s => s + 1);
    else onComplete();
  };

  return (
    <div className="w-full h-full bg-neutral-950 flex flex-col relative" onClick={handleNext}>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className={`w-64 h-64 border border-neutral-800 bg-neutral-900 flex items-center justify-center text-neutral-700 transition-opacity duration-1000 ${step === 4 ? 'opacity-0' : 'opacity-100'}`}>
          [ 이미지 컷씬 영역 ]
        </div>
      </div>

      <div className={`absolute inset-x-0 bottom-24 text-center transition-opacity duration-700 ${step === 4 ? 'opacity-0' : 'opacity-100'}`}>
        <p className="text-xl text-neutral-300 font-serif leading-relaxed px-8">
          {scene?.text}
        </p>
      </div>

      {step === 4 && <div className="absolute inset-0 bg-black z-50 flex items-center justify-center"><p className="text-white">Day 1</p></div>}
    </div>
  );
};
