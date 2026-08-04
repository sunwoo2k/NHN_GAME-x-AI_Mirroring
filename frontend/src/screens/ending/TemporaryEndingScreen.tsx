import React from 'react';

export const TemporaryEndingScreen: React.FC = () => (
  <div className="w-full h-full bg-black flex flex-col items-center justify-center text-white relative">
    <div className="text-center animate-fade-in-up">
      <h1 className="text-5xl font-serif mb-6 text-red-600 font-bold tracking-widest">END OF DEMO</h1>
      <p className="text-neutral-400 text-lg max-w-md mx-auto leading-relaxed">
        현재 구현된 프로토타입은 여기까지입니다.<br/>
        플레이해주셔서 감사합니다.
      </p>
    </div>
    <button onClick={() => window.location.reload()} className="absolute bottom-20 px-8 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-500">
      처음으로 돌아가기
    </button>
  </div>
);
