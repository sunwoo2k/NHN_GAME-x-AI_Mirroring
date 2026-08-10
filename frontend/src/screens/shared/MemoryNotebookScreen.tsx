import React from 'react';
import {
  BookOpen,
  FileText,
  Frame,
  HelpCircle,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import type { Clue } from '../../game/types';

const UI_CORKBOARD_TEXTURE = '/assets/ui/corkboard-texture.png';
const UI_PAPER_TEXTURE = '/assets/ui/paper-panel-texture.png';
const UI_PUSH_PIN = '/assets/ui/pushpin.png';
const UI_POLAROID_FRAME = '/assets/ui/polaroid-frame.png';
const DAY1_FIRST_DAY_PHOTO = '/assets/day1/first-day-photo.png';

type CardPlacement = {
  left: string;
  top: string;
  rotate: number;
};

const CARD_PLACEMENTS: CardPlacement[] = [
  { left: '11%', top: '20%', rotate: -5 },
  { left: '42%', top: '13%', rotate: 2 },
  { left: '62%', top: '45%', rotate: 5 },
  { left: '31%', top: '59%', rotate: -3 },
];

const getClueIcon = (index: number) => {
  if (index === 0) return <ImageIcon size={30} />;
  if (index === 1) return <BookOpen size={30} />;
  if (index === 2) return <Frame size={30} />;
  return <FileText size={30} />;
};

const EvidenceNode: React.FC<{
  clue: Clue;
  index: number;
}> = ({ clue, index }) => {
  const placement = CARD_PLACEMENTS[index % CARD_PLACEMENTS.length];
  const isPhoto = clue.id === 'c1';

  return (
    <div
      className="absolute z-20 w-[clamp(126px,15vw,190px)]"
      style={{
        left: placement.left,
        top: placement.top,
        transform: `rotate(${placement.rotate}deg)`,
      }}
    >
      <div
        className={`relative border border-[#57493a] p-3 pb-10 shadow-[0_10px_24px_rgba(0,0,0,.42)] ${
          clue.acquired ? 'opacity-100' : 'opacity-75 grayscale'
        }`}
        style={{
          backgroundImage: `linear-gradient(rgba(221,210,186,.94), rgba(204,190,161,.94)), url("${UI_PAPER_TEXTURE}")`,
          backgroundSize: 'auto, 280px 280px',
          clipPath:
            'polygon(2% 3%, 96% 0, 100% 8%, 98% 92%, 92% 100%, 5% 97%, 0 90%, 2% 12%)',
        }}
      >
        <img
          src={UI_PUSH_PIN}
          alt=""
          className="pointer-events-none absolute -top-4 left-1/2 z-30 h-8 w-8 -translate-x-1/2 object-contain drop-shadow-[0_3px_3px_rgba(0,0,0,.55)]"
        />

        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border border-[#756653] bg-[#3d352d]">
          {clue.acquired && isPhoto ? (
            <img
              src={DAY1_FIRST_DAY_PHOTO}
              alt={clue.title}
              className="h-full w-full object-cover sepia saturate-50 contrast-95"
            />
          ) : clue.acquired ? (
            <div className="flex h-full w-full items-center justify-center text-[#d7c8aa]">
              {getClueIcon(index)}
            </div>
          ) : (
            <HelpCircle size={44} className="text-[#c6b99f]" />
          )}

          <img
            src={UI_POLAROID_FRAME}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-55 mix-blend-multiply"
          />
        </div>

        <div className="absolute inset-x-3 bottom-2 text-center">
          <p className="truncate font-serif text-sm font-bold tracking-wide text-[#342b22]">
            {clue.acquired ? clue.title : '미확인 단서'}
          </p>
        </div>
      </div>
    </div>
  );
};

export const MemoryNotebookScreen: React.FC<{
  clues: Clue[];
  onClose: () => void;
}> = ({ clues, onClose }) => {
  const acquiredCount = clues.filter((clue) => clue.acquired).length;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-sm animate-fade-in md:p-7"
      onClick={onClose}
    >
      <section
        className="relative h-full max-h-[820px] w-full max-w-6xl overflow-hidden border-2 border-[#3f352c] bg-[#4b3d31] shadow-[0_0_70px_rgba(0,0,0,.85)]"
        onClick={(event) => event.stopPropagation()}
        aria-label="증거 보드"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(rgba(54,43,34,.34), rgba(42,33,26,.54)), url("${UI_CORKBOARD_TEXTURE}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        <div className="absolute inset-3 border border-[#b8a588]/45 shadow-[inset_0_0_50px_rgba(0,0,0,.5)]" />

        <header className="absolute left-6 top-5 z-40 max-w-[58%] text-[#eee3ce] drop-shadow-[0_2px_3px_rgba(0,0,0,.85)]">
          <h2 className="font-serif text-2xl font-bold tracking-[0.12em] md:text-3xl">
            증거 보드
          </h2>
          <p className="mt-1 font-serif text-xs text-[#d4c5ab] md:text-sm">
            단서를 탐색하여 진실을 완성하세요.
          </p>
        </header>

        <div
          className="absolute right-6 top-5 z-40 border border-[#5a4a38] px-4 py-2 font-serif text-sm font-bold text-[#32281f] shadow"
          style={{
            backgroundImage: `linear-gradient(rgba(222,209,184,.95), rgba(201,186,156,.95)), url("${UI_PAPER_TEXTURE}")`,
            backgroundSize: 'auto, 240px 240px',
          }}
        >
          기억 단서 {acquiredCount}/{clues.length}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="기억 노트 닫기"
          className="absolute right-5 top-16 z-50 border border-[#594a39] bg-[#d4c3a4] p-2 text-[#342a21] shadow transition hover:bg-[#eadcc1] focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-200"
        >
          <X size={23} />
        </button>

        <svg
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="22" y1="35" x2="49" y2="28" stroke="rgba(105,25,22,.75)" strokeWidth=".55" />
          <line x1="51" y1="30" x2="69" y2="54" stroke="rgba(105,25,22,.75)" strokeWidth=".55" />
          <line x1="67" y1="56" x2="40" y2="69" stroke="rgba(105,25,22,.75)" strokeWidth=".55" />
          <line x1="24" y1="37" x2="39" y2="67" stroke="rgba(105,25,22,.58)" strokeWidth=".45" />
        </svg>

        <div className="absolute inset-x-5 bottom-5 top-20 z-20">
          {clues.map((clue, index) => (
            <EvidenceNode key={clue.id} clue={clue} index={index} />
          ))}
        </div>

        <div
          className="absolute bottom-5 right-5 z-30 flex items-center gap-2 border border-[#514230] px-4 py-2 font-serif text-sm font-bold text-[#352b22] shadow"
          style={{
            backgroundImage: `linear-gradient(rgba(219,205,179,.95), rgba(201,185,155,.95)), url("${UI_PAPER_TEXTURE}")`,
            backgroundSize: 'auto, 240px 240px',
            transform: 'rotate(2deg)',
          }}
        >
          <BookOpen size={18} />
          기억 노트
        </div>
      </section>
    </div>
  );
};