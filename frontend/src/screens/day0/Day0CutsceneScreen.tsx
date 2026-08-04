import React, { useState, useEffect } from 'react';

export const Day0CutsceneScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const sequence = async () => {
      await new Promise(r => setTimeout(r, 1500)); setStep(1);
      await new Promise(r => setTimeout(r, 3000)); setStep(2);
      await new Promise(r => setTimeout(r, 1000)); setStep(3);
      await new Promise(r => setTimeout(r, 1500)); setStep(4);
      await new Promise(r => setTimeout(r, 2000)); setStep(5);
      await new Promise(r => setTimeout(r, 2000)); onComplete();
    };
    sequence();
  }, [onComplete]);

  return (
    <div className="w-full h-full flex items-center justify-center bg-black text-white relative overflow-hidden">
      <button onClick={onComplete} className="absolute top-6 right-6 text-neutral-500 hover:text-white text-sm z-50 transition-colors">
        Skip &gt;&gt;
      </button>

      {step < 4 && (
        <div className={`absolute inset-0 bg-neutral-950 transition-transform duration-[3000ms] ease-out ${step > 0 ? 'scale-110' : 'scale-100'}`} />
      )}

      <div className="z-10 text-center px-8">
        <p className={`text-xl md:text-2xl font-light tracking-wide transition-opacity duration-1000 ${step === 1 ? 'opacity-100' : 'opacity-0 absolute'}`}>
          "소피... 나 알 것 같아, 이 집은—"
        </p>
        <p className={`text-4xl md:text-6xl font-bold text-red-600 transition-all duration-75 ${step === 2 ? 'opacity-100 scale-150' : 'opacity-0 absolute scale-100'}`}>
          쾅!!
        </p>
        <p className={`text-neutral-500 transition-opacity duration-1000 ${step === 3 ? 'opacity-100' : 'opacity-0 absolute'}`}>
          ...
        </p>
        <p className={`text-xl md:text-2xl font-light transition-opacity duration-1000 delay-500 ${step >= 4 ? 'opacity-100' : 'opacity-0 absolute'}`}>
          기억의 파편을 <br/><span className="text-blue-400 font-bold mt-2 inline-block">재조립</span>합니다.
        </p>
      </div>

      {/* Glitch Overlay Effect */}
      {step === 5 && <div className="absolute inset-0 bg-white/10 mix-blend-overlay animate-pulse pointer-events-none" />}
    </div>
  );
};
