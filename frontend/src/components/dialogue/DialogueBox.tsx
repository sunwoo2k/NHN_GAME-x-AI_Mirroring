import React from 'react';
import { ChevronRight } from 'lucide-react';

export const DialogueBox: React.FC<{
  speaker: string, text: string, showInput?: boolean, inputValue?: string,
  onInputChange?: (val: string) => void, onInputComplete?: () => void, onClick?: () => void
}> = ({ speaker, text, showInput, inputValue, onInputChange, onInputComplete, onClick }) => (
  <div className="absolute bottom-0 inset-x-0 p-6 z-30" onClick={showInput ? undefined : onClick}>
    <div className={`bg-neutral-900/95 backdrop-blur-md border border-neutral-700 rounded-xl p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] transition-all ${showInput ? 'ring-2 ring-blue-500' : 'cursor-pointer hover:border-neutral-500'}`}>
      <div className="mb-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-amber-500"></div>
        <h3 className="font-bold text-amber-100 text-lg tracking-wide">{speaker}</h3>
      </div>

      {!showInput ? (
        <p className="text-neutral-200 text-lg leading-relaxed min-h-[3rem] animate-fade-in">
          {text}
        </p>
      ) : (
        <div className="mt-2 flex flex-col gap-3 animate-fade-in" onClick={e => e.stopPropagation()}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange && onInputChange(e.target.value)}
            className="w-full bg-neutral-800 border-b-2 border-neutral-500 focus:border-blue-400 text-white px-3 py-2 outline-none text-lg transition-colors"
            placeholder="기억을 떠올려보자..."
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter' && inputValue?.trim()) onInputComplete && onInputComplete();
            }}
          />
          <button
            onClick={onInputComplete}
            disabled={!inputValue?.trim()}
            className="self-end px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-700 disabled:text-neutral-500 text-white rounded shadow transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            기억하기
          </button>
        </div>
      )}

      {!showInput && (
        <div className="absolute bottom-4 right-6 text-neutral-500 animate-pulse text-sm flex items-center gap-1">
          클릭하여 진행 <ChevronRight size={16} />
        </div>
      )}
    </div>
  </div>
);
