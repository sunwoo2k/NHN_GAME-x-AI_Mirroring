import React, { useState, useEffect } from 'react';
import {
  Home,
  Book,
  Settings,
  Paperclip,
  Send,
  PhoneOff,
  Phone,
  Video,
  Mic,
  MicOff,
  Volume2,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Image as ImageIcon,
  MoreHorizontal,
  Sprout,
  BookOpen,
  FolderOpen,
  Star,
  Pill,
} from 'lucide-react';
/* ==========================================
   Types
========================================== */
export type ScreenName = 'Title' | 'Day0Cutscene' | 'Prologue' | 'Dialogue' | 'Chat' | 'Exploration' | 'InspectModal' | 'Flashback' | 'Glitch' | 'VideoCall' | 'MemoryNotebook' | 'Day4Choice' | 'Day5Selection' | 'EndingA' | 'EndingB';

export type Day4Choice = 'investigate' | 'letGo';
export type Day5Choice = 'answer' | 'ignore' | 'confront';

/* ==========================================
   Branch Parser
   각 Day의 선택지는 "choice -> (조건) -> 결과 화면" 규칙의 테이블로 정의된다.
   choice에 해당하는 규칙을 순서대로 평가해 조건을 만족하는 첫 규칙을 반환하고,
   해당하는 규칙이 없으면 fallback을 반환한다. 규칙에 target 외의 부가 정보
   (예: 단서 해금 여부)를 실어 보내고 싶으면 rule 타입을 확장하면 된다.
========================================== */
interface BranchRule<TChoice extends string, TCtx> {
  choice: TChoice;
  condition?: (ctx: TCtx) => boolean;
  target: ScreenName;
}

function resolveBranch<TChoice extends string, TCtx, TRule extends BranchRule<TChoice, TCtx>>(
  rules: TRule[],
  choice: TChoice,
  ctx: TCtx,
  fallback: TRule
): TRule {
  return rules.find(r => r.choice === choice && (!r.condition || r.condition(ctx))) ?? fallback;
}

interface Day5BranchContext {
  sufficientClueScore: boolean;
}

type Day5BranchRule = BranchRule<Day5Choice, Day5BranchContext>;

const DAY5_BRANCH_RULES: Day5BranchRule[] = [
  { choice: 'answer', condition: ctx => ctx.sufficientClueScore, target: 'EndingB' },
  { choice: 'answer', target: 'EndingA' },
  { choice: 'ignore', target: 'EndingA' },
  { choice: 'confront', target: 'EndingA' },
];

const DAY5_FALLBACK_RULE: Day5BranchRule = { choice: 'ignore', target: 'EndingA' };

interface Day4BranchRule extends BranchRule<Day4Choice, undefined> {
  unlocksFinalClue: boolean;
}

const DAY4_BRANCH_RULES: Day4BranchRule[] = [
  { choice: 'investigate', unlocksFinalClue: true, target: 'Chat' },
  { choice: 'letGo', unlocksFinalClue: false, target: 'Chat' },
];

const DAY4_FALLBACK_RULE: Day4BranchRule = { choice: 'letGo', unlocksFinalClue: false, target: 'Chat' };

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface ChatMessage {
  id: number;
  sender: 'player' | 'sophie';
  text: string;
  time: string;
}

export interface Clue {
  id: string;
  title: string;
  description: string;
  acquired: boolean;
}

export interface PrologueScene {
  id: number;
  text: string;
  image: string | null;
}

export type CallStatus = 'incoming' | 'connected' | 'ended';

export interface ExplorationObject {
  id: string;
  name: string;
  description: string;
}

/* ==========================================
   Mock Data
========================================== */
export const PROLOGUE_SCENES: PrologueScene[] = [
  { id: 1, text: "특별한 날, 소피를 위한 선물을 준비했다.", image: null },
  { id: 2, text: "우리의 첫 날을 기념하는 꽃다발과 작은 편지.", image: null },
  { id: 3, text: "아, 편지가...", image: null },
  { id: 4, text: "안 돼!", image: null },
  { id: 5, text: "", image: null }
];

export const MOCK_DIALOGUE_DAY1: DialogueLine[] = [
  { speaker: "소피", text: "노아, 정신이 들어? 다행이다..." },
  { speaker: "노아", text: "여긴... 우리 집? 머리가 너무 아파." },
  { speaker: "소피", text: "사고가 있었어. 병원에서 퇴원해서 막 집에 온 참이야." },
  { speaker: "소피", text: "기억나는 게 있어? 우리가 처음 만난 날이라든가..." },
];

export const MOCK_DIALOGUE_DAY2: DialogueLine[] = [
  { speaker: "소피", text: "괜찮아, 당신은 이제 안전해. 내가 곁에 있잖아." },
  { speaker: "소피", text: "기억이 잘 안 난다고 했지? 천천히 생각해도 돼." },
  { speaker: "노아", text: "...고마워. 근데 이질감이 들어. 뭔가 잘못된 것 같아." }
];

export const MOCK_MESSAGES: ChatMessage[] = [
  { id: 1, sender: 'sophie', text: "안녕하세요, 괜찮은 아침이었어?", time: '09:12' },
  { id: 2, sender: 'player', text: "응, 그냥 평범해.", time: '09:13' },
  { id: 3, sender: 'sophie', text: "오늘은 통증이 좀 어때? 혹시 불편한 점 있으면 언제든 말해줘.", time: '09:13' },
  { id: 4, sender: 'player', text: "조금 뻐근해. 괜찮아.", time: '09:14' },
  { id: 5, sender: 'sophie', text: "알았어. 무리하지 마. 당신이 좋아하는 음악도 준비해뒀어. 오늘은 이 곡 어때? \"Night Drive\".", time: '09:15' },
  { id: 6, sender: 'player', text: "...고마워, 소피.", time: '09:15' },
  { id: 7, sender: 'sophie', text: "나는 항상 당신 편이야. 당신이 기억하지 못해도, 나는 기억하니까.", time: '09:15' }
];

export const INITIAL_CLUES: Clue[] = [
  { id: 'c1', title: '우리의 첫 날', description: 'Day 1 - 05.12, 함께 찍은 폴라로이드 사진.', acquired: false },
  { id: 'c2', title: '낡은 일기장', description: '서랍 속 깊은 곳에 숨겨져 있던 일기장.', acquired: false },
  { id: 'c3', title: '부서진 액자', description: '누군가 고의로 망가뜨린 듯한 흔적이 있다.', acquired: false },
  { id: 'c4', title: '의문의 처방전', description: '이름이 지워진 약봉투. 알 수 없는 성분들.', acquired: false },
  { id: 'c5', title: '위화감의 조각', description: '집요하게 파고든 끝에야 겨우 보이는, 설명되지 않는 단서.', acquired: false }
];

/* ==========================================
   Shared Components
========================================== */
const GameViewport: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => (
  <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-black">
    <main
      className="relative overflow-hidden bg-black font-sans shadow-2xl"
      style={{
        width: 'min(100vw, calc(100vh * 16 / 9))',
        height: 'min(100vh, calc(100vw * 9 / 16))',
      }}
    >
      {children}
    </main>
  </div>
);

const IconButton: React.FC<{icon: React.ReactNode, onClick: () => void}> = ({ icon, onClick }) => (
  <button 
    onClick={onClick}
    className="p-3 bg-neutral-800/80 hover:bg-neutral-700 backdrop-blur-sm rounded-full text-white transition-all shadow-md active:scale-95 focus:outline-none focus:ring-2 focus:ring-neutral-500"
  >
    {icon}
  </button>
);

const DayBadge: React.FC<{ day: number }> = ({ day }) => (
  <div className="px-5 py-2 bg-neutral-900/90 backdrop-blur-md rounded-full font-serif font-bold text-lg tracking-widest shadow-lg border border-neutral-700">
    DAY {day}
  </div>
);

const GameHeader: React.FC<{day: number, theme?: 'dark' | 'light', openNotebook: () => void, goHome: () => void}> = ({ day, theme = 'dark', openNotebook, goHome }) => {
  if (day === 0) return null;
  return (
    <div className={`absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50 ${theme === 'light' ? 'text-neutral-800' : 'text-neutral-200'}`}>
      <DayBadge day={day} />
      <div className="flex gap-3">
        <IconButton icon={<Book size={20} />} onClick={openNotebook} />
        <IconButton icon={<Home size={20} />} onClick={goHome} />
        <IconButton icon={<Settings size={20} />} onClick={() => console.log('Settings clicked')} />
      </div>
    </div>
  );
};

const ObjectiveNote: React.FC<{text: string}> = ({ text }) => (
  <div className="absolute top-20 left-1/2 -translate-x-1/2 px-6 py-3 bg-neutral-900/90 backdrop-blur-sm border border-neutral-700/50 rounded-lg shadow-xl z-40 text-center animate-fade-in">
    <p className="text-amber-100/90 text-sm font-medium tracking-wide">
      <span className="text-amber-500 mr-2">▶</span>{text}
    </p>
  </div>
);

const MemoryCounter: React.FC<{acquired: number, total: number}> = ({ acquired, total }) => (
  <div className="absolute bottom-6 left-6 z-40">
    <div className="flex items-center gap-2 px-4 py-2 bg-neutral-900/90 backdrop-blur-md border border-neutral-700 rounded-full shadow-lg">
      <Search size={16} className="text-amber-500" />
      <span className="text-sm font-medium text-neutral-300">
        발견한 단서 <span className="text-white font-bold">{acquired}</span> / {total}
      </span>
    </div>
  </div>
);

const MemoryNoteButton: React.FC<{onClick: () => void}> = ({ onClick }) => (
  <button 
    onClick={onClick}
    className="absolute bottom-6 right-6 z-40 px-6 py-3 bg-neutral-800/90 hover:bg-neutral-700 backdrop-blur-md border border-neutral-600 rounded-full shadow-lg transition-all flex items-center gap-2 group focus:outline-none focus:ring-2 focus:ring-amber-500"
  >
    <Book size={18} className="text-amber-500 group-hover:scale-110 transition-transform" />
    <span className="font-bold text-amber-100">기억 노트</span>
  </button>
);

const CharacterPortrait: React.FC<{ name: string, align: 'left' | 'right' }> = ({ name, align }) => (
  <div className={`absolute bottom-48 ${align === 'left' ? 'left-8' : 'right-8'} w-32 h-40 bg-neutral-800 border-2 border-neutral-600 rounded-t-lg shadow-2xl flex flex-col items-center justify-end overflow-hidden z-20`}>
     <div className="w-full h-full bg-neutral-700/50 flex items-center justify-center">
       <span className="text-neutral-500 text-sm">Portrait</span>
     </div>
     <div className="w-full bg-neutral-900 py-1 text-center border-t border-neutral-700">
       <span className="text-xs font-bold text-neutral-300">{name}</span>
     </div>
  </div>
);

const DialogueBox: React.FC<{ 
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

const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isPlayer = message.sender === 'player';
  return (
    <div className={`flex w-full ${isPlayer ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[70%] p-3 rounded-2xl shadow-sm ${isPlayer ? 'bg-blue-600 text-white rounded-br-none' : 'bg-neutral-100 text-neutral-900 rounded-bl-none'}`}>
        {message.text}
        <div className={`text-xs mt-1 opacity-60 ${isPlayer ? 'text-right' : 'text-left'}`}>{message.time}</div>
      </div>
    </div>
  );
};

const EvidenceCard: React.FC<{ clue: Clue, onClick?: () => void }> = ({ clue, onClick }) => (
  <div 
    onClick={onClick}
    className={`p-4 rounded-lg border ${clue.acquired ? 'bg-neutral-800 border-amber-900/50 hover:border-amber-700/80 cursor-pointer shadow-md' : 'bg-neutral-900/50 border-neutral-800 opacity-60'} transition-all`}
  >
    <div className="flex items-start gap-3">
      <div className={`p-2 rounded ${clue.acquired ? 'bg-amber-900/30 text-amber-500' : 'bg-neutral-800 text-neutral-600'}`}>
        {clue.acquired ? <ImageIcon size={20} /> : <Search size={20} />}
      </div>
      <div>
        <h4 className={`font-bold ${clue.acquired ? 'text-amber-100' : 'text-neutral-500'}`}>
          {clue.acquired ? clue.title : '미발견 단서'}
        </h4>
        <p className="text-sm text-neutral-400 mt-1 line-clamp-2">
          {clue.acquired ? clue.description : '조건을 만족하여 해금하세요.'}
        </p>
      </div>
    </div>
  </div>
);

/* ==========================================
   Screens
========================================== */
const TitleScreen: React.FC<{
  onStartGame: () => void;
}> = ({ onStartGame }) => (
  <div className="relative h-full w-full overflow-hidden bg-black">
    {/* 실제 배경 이미지 */}
    <img
      src="/assets/opening/title-background.png"
      alt="미러링 타이틀 배경"
      className="absolute inset-0 h-full w-full object-cover object-center"
      onError={(event) => {
        console.error(
          '타이틀 배경 이미지 로딩 실패:',
          event.currentTarget.src,
        );
      }}
    />

    {/* 왼쪽 글자 영역을 위한 그라데이션 */}
    <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/5" />

    {/* 화면 가장자리의 낡은 필름 효과 */}
    <div className="pointer-events-none absolute inset-3 border border-[#d6cbb4]/25" />

    {/* 왼쪽 타이틀 및 메뉴 */}
    <section
      className="
        absolute
        bottom-[9%]
        left-[7%]
        top-[8%]
        z-20
        flex
        w-[34%]
        min-w-[320px]
        max-w-[470px]
        flex-col
        justify-center
      "
    >
      <header className="mb-9 text-[#e7decb]">
        <h1
          className="
            font-serif
            text-6xl
            font-bold
            leading-none
            tracking-[0.15em]
            drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]
            md:text-7xl
            xl:text-8xl
          "
        >
          미러링
        </h1>

        <p className="mt-4 font-serif text-xl tracking-wide text-[#cfc4ae]">
          (Mirroring)
        </p>

        <div className="my-5 h-px w-full bg-[#d3c6aa]/50" />

        <p className="font-serif text-lg leading-relaxed tracking-wide text-[#ded4c0] xl:text-xl">
          당신이 기억하는 사랑은,
          <br />
          진짜였을까?
        </p>
      </header>

      <nav
        className="flex w-full flex-col gap-3"
        aria-label="메인 메뉴"
      >
        <TitleMenuButton
          label="새 게임"
          icon={<Sprout size={27} strokeWidth={2.2} />}
          onClick={onStartGame}
        />

        <TitleMenuButton
          label="이어하기"
          icon={<BookOpen size={27} strokeWidth={2.2} />}
          disabled
        />

        <TitleMenuButton
          label="불러오기"
          icon={<FolderOpen size={27} strokeWidth={2.2} />}
          disabled
        />

        <TitleMenuButton
          label="설정"
          icon={<Settings size={27} strokeWidth={2.2} />}
        />

        <TitleMenuButton
          label="크레딧"
          icon={<Star size={27} strokeWidth={2.2} />}
        />
      </nav>
    </section>

    <footer
      className="
        absolute
        bottom-4
        left-1/2
        z-20
        -translate-x-1/2
        whitespace-nowrap
        text-[10px]
        tracking-[0.2em]
        text-[#9d9485]
      "
    >
      © 2026 MIRRORING. ALL RIGHTS RESERVED.
    </footer>
  </div>
);
interface TitleMenuButtonProps {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

const TitleMenuButton: React.FC<TitleMenuButtonProps> = ({
  label,
  icon,
  onClick,
  disabled = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="
      title-paper-button
      group
      flex
      min-h-[58px]
      w-full
      items-center
      gap-5
      px-7
      text-left
      font-serif
      text-xl
      font-bold
      tracking-wide
      text-[#211c17]
      transition
      duration-200
      hover:-translate-y-0.5
      hover:brightness-110
      active:translate-y-0
      disabled:cursor-not-allowed
      disabled:opacity-45
    "
  >
    <span className="flex w-8 items-center justify-center">
      {icon}
    </span>

    <span>{label}</span>
  </button>
);

const Day0CutsceneScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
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

const PrologueScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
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

const DialogueScreen: React.FC<{ 
  day: number;
  dialogueData: DialogueLine[];
  onNextScreen: (screen: ScreenName) => void;
  firstMemoryText: string;
  setFirstMemoryText: (t: string) => void;
}> = ({
  day,
  dialogueData,
  onNextScreen,
  firstMemoryText,
  setFirstMemoryText
}) => {
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [showInput, setShowInput] = useState(false);
  const [tempInput, setTempInput] = useState("");

  const handleNextDialogue = () => {
    if (showInput) return;
    
    // Day 1 Specific Logic: Stop at line 3 to ask for input if not provided yet
    if (day === 1 && dialogueIdx === 3 && !firstMemoryText) {
      setShowInput(true);
      return;
    }

    if (dialogueIdx < dialogueData.length - 1) {
      setDialogueIdx(p => p + 1);
    } else {
      onNextScreen('Exploration');
    }
  };

  const handleInputComplete = () => {
    if (tempInput.trim() === "") return;
    setFirstMemoryText(tempInput);
    setShowInput(false);
    handleNextDialogue();
  };

  const currentLine = dialogueData[dialogueIdx] || dialogueData[0];

  return (
    <div className="w-full h-full bg-neutral-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 z-10" />
      <div className="w-full h-full flex items-center justify-center text-neutral-700 font-mono text-2xl opacity-20 z-0">
        [ 거실 배경 ]
      </div>
      
      {currentLine.speaker === '소피' && <CharacterPortrait name="소피" align="right" />}
      {currentLine.speaker === '노아' && <CharacterPortrait name="노아" align="left" />}
      
      <DialogueBox 
        speaker={currentLine.speaker} 
        text={currentLine.text}
        showInput={showInput}
        inputValue={tempInput}
        onInputChange={setTempInput}
        onInputComplete={handleInputComplete}
        onClick={handleNextDialogue}
      />
    </div>
  );
};

const DAY4_HOTSPOT_CLUE_IDS = ['c2', 'c3', 'c4'];

const ExplorationScreen: React.FC<{
  day: number; clues: Clue[]; openModal: (clueId: string) => void; openNotebook: () => void;
  onTempNextDay: () => void; day1RequiredClueComplete: boolean; onDay4Complete: () => void;
}> = ({ day, clues, openModal, openNotebook, onTempNextDay, day1RequiredClueComplete, onDay4Complete }) => {

  // Calculate acquired count based on specific day rules
  const acquiredCount = day === 1
    ? clues.filter(c => c.id === 'c1' && c.acquired).length
    : day === 4
    ? clues.filter(c => DAY4_HOTSPOT_CLUE_IDS.includes(c.id) && c.acquired).length
    : clues.filter(c => c.acquired).length;
  const totalCount = day === 1 ? 1 : day === 4 ? DAY4_HOTSPOT_CLUE_IDS.length : clues.length;
  const day4Complete = day === 4 && acquiredCount === DAY4_HOTSPOT_CLUE_IDS.length;

  return (
    <div className="w-full h-full bg-neutral-800 relative">
      <div className="w-full h-full flex items-center justify-center text-neutral-600 font-mono text-xl">
        [ 거실 배경 ]
      </div>

      <ObjectiveNote text={day === 1 ? "방 안을 둘러보고 단서를 찾으세요." : day === 4 ? "쌓여가는 위화감의 정체를 찾아보세요." : "단서를 더 수집하세요."} />
      <MemoryCounter acquired={acquiredCount} total={totalCount} />
      <MemoryNoteButton onClick={openNotebook} />

      {/* Day 1 Photo Hotspot */}
      {day === 1 && (
        <button
          aria-label="사진 액자 조사"
          className="absolute left-[20%] top-[40%] w-32 h-32 border-4 border-dashed border-amber-500/80 hover:border-amber-400 bg-amber-500/20 cursor-pointer flex items-center justify-center group z-40 transition-all focus:outline-none focus:ring-4 focus:ring-amber-500"
          onClick={() => openModal('c1')}
        >
          <span className="absolute -top-10 bg-black/90 text-amber-200 px-3 py-1 border border-amber-700/50 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded pointer-events-none shadow-md">
            사진 액자 조사
          </span>
          <ImageIcon size={32} className="text-amber-500/50 group-hover:text-amber-400/80 transition-colors" />
        </button>
      )}

      {/* Day 1 Progression Button */}
      {day === 1 && day1RequiredClueComplete && (
        <button
          onClick={onTempNextDay}
          className="absolute bottom-28 right-1/2 translate-x-1/2 px-10 py-4 font-bold text-neutral-900 bg-amber-500 hover:bg-amber-400 rounded-lg z-40 animate-bounce shadow-[0_0_20px_rgba(245,158,11,0.4)] focus:outline-none focus:ring-4 focus:ring-amber-300 transition-colors"
        >
          Day 2로 이동
        </button>
      )}

      {/* Day 4 Hotspots */}
      {day === 4 && (
        <>
          <button
            aria-label="낡은 일기장 조사"
            className="absolute left-[15%] top-[35%] w-28 h-28 border-4 border-dashed border-amber-500/80 hover:border-amber-400 bg-amber-500/20 cursor-pointer flex items-center justify-center group z-40 transition-all focus:outline-none focus:ring-4 focus:ring-amber-500"
            onClick={() => openModal('c2')}
          >
            <span className="absolute -top-10 bg-black/90 text-amber-200 px-3 py-1 border border-amber-700/50 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded pointer-events-none shadow-md">
              낡은 일기장 조사
            </span>
            <BookOpen size={28} className="text-amber-500/50 group-hover:text-amber-400/80 transition-colors" />
          </button>
          <button
            aria-label="부서진 액자 조사"
            className="absolute left-[45%] top-[55%] w-28 h-28 border-4 border-dashed border-amber-500/80 hover:border-amber-400 bg-amber-500/20 cursor-pointer flex items-center justify-center group z-40 transition-all focus:outline-none focus:ring-4 focus:ring-amber-500"
            onClick={() => openModal('c3')}
          >
            <span className="absolute -top-10 bg-black/90 text-amber-200 px-3 py-1 border border-amber-700/50 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded pointer-events-none shadow-md">
              부서진 액자 조사
            </span>
            <ImageIcon size={28} className="text-amber-500/50 group-hover:text-amber-400/80 transition-colors" />
          </button>
          <button
            aria-label="의문의 처방전 조사"
            className="absolute left-[72%] top-[38%] w-28 h-28 border-4 border-dashed border-amber-500/80 hover:border-amber-400 bg-amber-500/20 cursor-pointer flex items-center justify-center group z-40 transition-all focus:outline-none focus:ring-4 focus:ring-amber-500"
            onClick={() => openModal('c4')}
          >
            <span className="absolute -top-10 bg-black/90 text-amber-200 px-3 py-1 border border-amber-700/50 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded pointer-events-none shadow-md">
              의문의 처방전 조사
            </span>
            <Pill size={28} className="text-amber-500/50 group-hover:text-amber-400/80 transition-colors" />
          </button>
        </>
      )}

      {/* Day 4 Progression Button */}
      {day4Complete && (
        <button
          onClick={onDay4Complete}
          className="absolute bottom-28 right-1/2 translate-x-1/2 px-10 py-4 font-bold text-neutral-900 bg-amber-500 hover:bg-amber-400 rounded-lg z-40 animate-bounce shadow-[0_0_20px_rgba(245,158,11,0.4)] focus:outline-none focus:ring-4 focus:ring-amber-300 transition-colors"
        >
          생각을 정리한다
        </button>
      )}
    </div>
  );
};

const InspectModal: React.FC<{ 
  clueId: string | null; clues: Clue[]; onClose: () => void; onAcquire: (id: string) => void;
  day1PhotoFlipped: boolean; setDay1PhotoFlipped: (f: boolean) => void;
  day1RequiredClueComplete: boolean; setDay1RequiredClueComplete: (c: boolean) => void;
}> = ({ clueId, clues, onClose, onAcquire, day1PhotoFlipped, setDay1PhotoFlipped, day1RequiredClueComplete, setDay1RequiredClueComplete }) => {
  if (!clueId) return null;
  const clue = clues.find(c => c.id === clueId) || clues[0];
  const isDay1Photo = clueId === 'c1';

  const handleFlip = (side: 'front' | 'back') => {
    setDay1PhotoFlipped(side === 'back');
    if (side === 'back') {
      // Set completion state
      setDay1RequiredClueComplete(true);
      // Acquire clue idempotently
      onAcquire(clueId);
    }
  };

  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div 
        className="bg-neutral-900 border border-neutral-700 w-full max-w-2xl h-[36rem] flex flex-col rounded-lg overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Success Banner */}
        {isDay1Photo && day1RequiredClueComplete && (
          <div className="absolute top-0 inset-x-0 bg-green-600/90 text-white text-center py-2 text-sm font-bold z-30 animate-fade-in shadow-md">
            ✓ 필수 실마리를 확인했습니다 (1/1)
          </div>
        )}

        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-neutral-500 hover:text-white p-2 z-20 bg-neutral-800 rounded-full hover:bg-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-500"
          aria-label="모달 닫기"
        >
          <X size={24} />
        </button>

        <div className="flex-1 flex flex-col items-center justify-center p-8">
          
          {/* Visual Presentation Area */}
          <div className="w-full h-72 flex items-center justify-center mb-6 relative perspective-1000">
            {isDay1Photo ? (
              <div className="transition-all duration-500">
                {!day1PhotoFlipped ? (
                  /* Front of Photo */
                  <div className="flex flex-col items-center">
                    <div className="w-56 h-64 bg-white p-4 pb-14 shadow-xl transform -rotate-2 border border-neutral-200">
                      <div className="w-full h-full bg-neutral-300 flex items-center justify-center border border-neutral-400/50">
                        <ImageIcon size={56} className="text-neutral-500" />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Back of Photo */
                  <div className="flex flex-col items-center">
                    <div className="w-56 h-64 bg-[#f2ebd9] p-6 shadow-xl transform rotate-2 flex flex-col items-center justify-center border border-[#d3c8b1]">
                      <span className="text-6xl font-mono font-bold tracking-widest text-neutral-800/80 mb-6 border-b-2 border-neutral-800/20 pb-4">05.12</span>
                      <span className="text-sm font-serif text-neutral-700">우리가 처음 만난 날.</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-64 h-64 bg-neutral-800 border-4 border-neutral-700 flex items-center justify-center shadow-inner rounded-lg">
                <Search size={48} className="text-neutral-600" />
              </div>
            )}
          </div>

          {/* Text Area */}
          <h2 className="text-2xl font-bold text-neutral-100 mb-3 text-center">
            {isDay1Photo && day1PhotoFlipped ? "사진 뒷면" : clue.title}
          </h2>
          <p className="text-neutral-400 text-center max-w-md min-h-[3rem]">
            {isDay1Photo && day1PhotoFlipped ? "누군가 서둘러 적어둔 듯한 잉크 자국." : clue.description}
          </p>

          {/* Controls */}
          <div className="mt-6 flex gap-4">
            {isDay1Photo ? (
              <>
                <button 
                  onClick={() => handleFlip('front')} 
                  className={`px-8 py-3 rounded font-bold transition-colors border shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${!day1PhotoFlipped ? 'bg-amber-700 border-amber-600 text-white' : 'bg-neutral-800 border-neutral-600 text-neutral-400 hover:text-white hover:bg-neutral-700'}`}
                >
                  앞면
                </button>
                <button 
                  onClick={() => handleFlip('back')} 
                  className={`px-8 py-3 rounded font-bold transition-colors border shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${day1PhotoFlipped ? 'bg-amber-700 border-amber-600 text-white' : 'bg-neutral-800 border-neutral-600 text-neutral-400 hover:text-white hover:bg-neutral-700'}`}
                >
                  뒷면
                </button>
              </>
            ) : (
              !clue.acquired && (
                <button 
                  onClick={() => { onAcquire(clueId); onClose(); }} 
                  className="px-8 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded shadow-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  단서 획득하기
                </button>
              )
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

const ChatScreen: React.FC<{ initialMessages: ChatMessage[] }> = ({ initialMessages }) => (
  <div className="w-full h-full bg-[#e5ddd5] flex flex-col font-sans">
    <div className="bg-[#075e54] text-white p-4 flex items-center gap-4 shadow-md z-10">
      <button><ChevronLeft size={24} /></button>
      <div className="w-10 h-10 bg-neutral-300 rounded-full flex items-center justify-center overflow-hidden border-2 border-white/20">
        <span className="text-neutral-500 text-xs">Sophie</span>
      </div>
      <div className="flex-1">
        <h2 className="font-bold text-lg leading-tight">소피</h2>
        <span className="text-xs text-green-200">온라인</span>
      </div>
      <div className="flex gap-4">
        <Video size={20} />
        <PhoneOff size={20} className="rotate-90" />
        <MoreHorizontal size={20} />
      </div>
    </div>

    <div className="flex-1 overflow-y-auto p-4 bg-opacity-50">
      {initialMessages.map(msg => <ChatBubble key={msg.id} message={msg} />)}
    </div>

    <div className="bg-[#f0f0f0] p-3 flex items-center gap-2 z-10 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <button className="p-2 text-neutral-500 hover:text-neutral-700 transition-colors"><Paperclip size={24} /></button>
      <input type="text" placeholder="메시지를 입력하세요" className="flex-1 rounded-full px-4 py-2 border border-neutral-300 focus:outline-none focus:border-blue-500 bg-white text-neutral-800" />
      <button className="p-2 bg-[#128c7e] text-white rounded-full hover:bg-[#075e54] transition-colors"><Send size={20} className="ml-1" /></button>
    </div>
  </div>
);

const VideoCallScreen: React.FC = () => (
  <div className="w-full h-full bg-neutral-900 relative overflow-hidden flex flex-col">
    {/* Main Video Area (Sophie) */}
    <div className="flex-1 relative flex items-center justify-center bg-neutral-800 border-b border-neutral-700">
      <div className="absolute inset-0 bg-neutral-900 opacity-50"></div>
      <div className="text-neutral-600 flex flex-col items-center gap-4">
        <Video size={64} className="opacity-20" />
        <span className="font-mono text-xl tracking-widest opacity-40">CONNECTING...</span>
      </div>
      
      <div className="absolute top-6 right-6 w-48 h-64 bg-neutral-900 border-2 border-neutral-600 rounded-lg shadow-xl overflow-hidden flex items-center justify-center z-10">
        <span className="text-neutral-600">내 카메라</span>
      </div>

      <div className="absolute top-6 left-6 flex items-center gap-4 text-white z-10">
        <span className="px-3 py-1 bg-black/60 rounded-full flex items-center gap-2 text-sm font-mono backdrop-blur-sm border border-neutral-700">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div> 03:42
        </span>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-black/60 px-8 py-4 rounded-full backdrop-blur-md border border-neutral-700 z-10">
        <button className="p-4 bg-neutral-700 hover:bg-neutral-600 rounded-full text-white transition-colors"><MicOff size={24} /></button>
        <button className="p-4 bg-red-600 hover:bg-red-700 rounded-full text-white transition-colors shadow-[0_0_15px_rgba(220,38,38,0.5)]"><PhoneOff size={24} /></button>
      </div>
    </div>
  </div>
);

const MemoryNotebookScreen: React.FC<{clues: Clue[], onClose: () => void}> = ({ clues, onClose }) => (
  <div className="absolute inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-8 animate-fade-in">
    <div className="w-full max-w-4xl h-full max-h-[800px] bg-[#1a1a1a] rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-neutral-800 flex flex-col overflow-hidden relative">
      
      <div className="bg-neutral-900 p-6 flex justify-between items-center border-b border-neutral-800">
        <h2 className="text-3xl font-serif font-bold text-amber-500 tracking-wider flex items-center gap-3">
          <Book size={32} /> 기억 노트
        </h2>
        <button onClick={onClose} className="p-2 text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-700 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-500">
          <X size={24} />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {clues.map(clue => <EvidenceCard key={clue.id} clue={clue} />)}
        </div>
      </div>
    </div>
  </div>
);

const FlashbackScreen: React.FC<{onClose: () => void}> = ({ onClose }) => (
  <div className="absolute inset-0 z-50 bg-white flex flex-col items-center justify-center animate-flash" onClick={onClose}>
    <h1 className="text-6xl md:text-8xl font-serif font-bold text-black opacity-10 tracking-[1em] -ml-[1em] blur-[2px]">MEMORY</h1>
    <p className="absolute bottom-20 text-neutral-500 tracking-widest text-sm animate-pulse">클릭하여 돌아가기</p>
  </div>
);

const GlitchScreen: React.FC = () => (
  <div className="absolute inset-0 z-50 bg-black flex items-center justify-center overflow-hidden pointer-events-none">
    <div className="text-white text-6xl font-mono font-bold animate-glitch-1 absolute mix-blend-screen text-red-500">SYSTEM ERROR</div>
    <div className="text-white text-6xl font-mono font-bold animate-glitch-2 absolute mix-blend-screen text-blue-500">SYSTEM ERROR</div>
    <div className="text-white text-6xl font-mono font-bold absolute">SYSTEM ERROR</div>
    <div className="w-full h-1 bg-white absolute top-1/3 animate-scanline mix-blend-overlay"></div>
  </div>
);

const Day4ChoiceScreen: React.FC<{ onChoice: (choice: Day4Choice) => void }> = ({ onChoice }) => (
  <div className="w-full h-full bg-neutral-950 relative overflow-hidden flex flex-col items-center justify-center text-white text-center px-10">
    <span className="text-sm tracking-widest text-neutral-500 font-mono mb-4">DAY 4 · 밤</span>
    <h2 className="text-2xl font-serif font-bold text-amber-100 mb-10 max-w-lg leading-relaxed">
      모아둔 단서들이 하나의 위화감으로 겹쳐진다.<br/>
      이 감각을, 어떻게 할 것인가.
    </h2>
    <div className="flex gap-4">
      <button
        onClick={() => onChoice('investigate')}
        className="px-8 py-4 rounded-lg font-bold text-neutral-900 bg-amber-500 hover:bg-amber-400 transition-colors shadow-[0_0_20px_rgba(245,158,11,0.4)] focus:outline-none focus:ring-4 focus:ring-amber-300"
      >
        더 깊이 파고든다
      </button>
      <button
        onClick={() => onChoice('letGo')}
        className="px-8 py-4 rounded font-medium text-neutral-300 bg-neutral-800/80 hover:bg-neutral-700 border border-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-500"
      >
        애써 무시한다
      </button>
    </div>
  </div>
);

const Day5SelectionScreen: React.FC<{ onChoice: (choice: Day5Choice) => void; sufficientClueScore: boolean }> = ({ onChoice, sufficientClueScore }) => {
  const [callerRevealed, setCallerRevealed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setCallerRevealed(true), 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="w-full h-full bg-neutral-950 relative overflow-hidden flex flex-col items-center justify-center text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 to-black opacity-90" />

      <div className="relative z-10 flex flex-col items-center gap-2">
        <div className="w-24 h-24 rounded-full bg-neutral-800 border-2 border-neutral-600 flex items-center justify-center mb-4 animate-pulse">
          <Phone size={36} className="text-neutral-400" />
        </div>
        <span className="text-sm tracking-widest text-neutral-500 font-mono">영상통화 수신</span>
        <h2 className="text-3xl font-serif font-bold min-h-[2.5em] flex items-center">
          {!callerRevealed ? (
            <span className="text-neutral-600">알 수 없는 발신자</span>
          ) : (
            <span className="text-amber-100 animate-fade-in">소피</span>
          )}
        </h2>
      </div>

      <div className="relative z-10 mt-16 flex flex-col items-center gap-5">
        <button
          onClick={() => onChoice('answer')}
          className={`relative px-10 py-4 rounded-lg font-bold text-neutral-900 bg-amber-500 hover:bg-amber-400 transition-colors focus:outline-none focus:ring-4 focus:ring-amber-300 ${sufficientClueScore ? 'shadow-[0_0_30px_rgba(245,158,11,0.6)]' : 'animate-unstable-glow'}`}
        >
          전화를 받는다
        </button>
        <div className="flex gap-4">
          <button
            onClick={() => onChoice('ignore')}
            className="px-6 py-3 rounded font-medium text-neutral-300 bg-neutral-800/80 hover:bg-neutral-700 border border-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-500"
          >
            무시한다
          </button>
          <button
            onClick={() => onChoice('confront')}
            className="px-6 py-3 rounded font-medium text-neutral-300 bg-neutral-800/80 hover:bg-neutral-700 border border-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-500"
          >
            소피 앞에서 확인한다
          </button>
        </div>
      </div>
    </div>
  );
};

const EndingAScreen: React.FC<{ onLoopBack: () => void }> = ({ onLoopBack }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const sequence = async () => {
      await new Promise(r => setTimeout(r, 1500)); if (cancelled) return; setStep(1);
      await new Promise(r => setTimeout(r, 2500)); if (cancelled) return; setStep(2);
      await new Promise(r => setTimeout(r, 2000)); if (cancelled) return; setStep(3);
      await new Promise(r => setTimeout(r, 1800)); if (cancelled) return; onLoopBack();
    };
    sequence();
    return () => { cancelled = true; };
  }, [onLoopBack]);

  return (
    <div className="w-full h-full bg-neutral-950 flex flex-col items-center justify-center text-center px-10 relative overflow-hidden">
      <h1 className={`text-4xl font-serif font-bold text-amber-100 mb-6 transition-opacity duration-1000 ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>
        완벽한 새장
      </h1>
      <p className={`text-neutral-400 text-lg max-w-lg leading-relaxed transition-opacity duration-1000 ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
        모든 것이 다시, 완벽하게 제자리로 돌아온다.<br/>
        의심도, 흠집도 남지 않은 채로.
      </p>
      <p className={`mt-10 text-xs tracking-[0.3em] text-neutral-600 font-mono transition-opacity duration-700 ${step >= 3 ? 'opacity-100' : 'opacity-0'}`}>
        저장 데이터가 초기화되었습니다 · 불러오기 비활성화
      </p>
    </div>
  );
};

const EndingBScreen: React.FC = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const sequence = async () => {
      await new Promise(r => setTimeout(r, 1200)); setStep(1);
      await new Promise(r => setTimeout(r, 1800)); setStep(2);
      await new Promise(r => setTimeout(r, 2200)); setStep(3);
      await new Promise(r => setTimeout(r, 2500)); setStep(4);
      await new Promise(r => setTimeout(r, 2500)); setStep(5);
    };
    sequence();
  }, []);

  const dissolved = step >= 2;

  return (
    <div className="w-full h-full relative overflow-hidden bg-neutral-950">
      {/* Style A -> Style B transition layer */}
      <div
        className="absolute inset-0 transition-all duration-[2000ms] ease-out"
        style={{
          filter: dissolved ? 'grayscale(0) contrast(1)' : 'grayscale(1) contrast(1.2)',
          backgroundColor: dissolved ? '#f4f6f8' : '#171717',
        }}
      >
        {step === 1 && (
          <>
            <div className="absolute inset-0 bg-white/10 mix-blend-overlay animate-pulse pointer-events-none" />
            <div className="w-full h-1 bg-white absolute top-1/3 animate-scanline mix-blend-overlay" />
          </>
        )}

        {!dissolved ? (
          <div className="w-full h-full flex items-center justify-center text-neutral-600 font-mono text-lg">
            [ 흑백 영상통화 연결 중... ]
          </div>
        ) : (
          <div className="w-full h-full flex flex-col">
            {/* Modern flat video call UI */}
            <div className="flex-1 relative flex items-center justify-center bg-slate-100 border-b border-slate-200">
              <div className={`flex flex-col items-center gap-3 text-slate-500 transition-opacity duration-1000 ${step >= 3 ? 'opacity-100' : 'opacity-0'}`}>
                <div className="w-56 h-56 rounded-xl bg-slate-200 border border-slate-300 flex items-center justify-center">
                  <span className="text-sm text-slate-400 text-center px-4">[ 진짜 소피 — 눈가가 붉고 지친 얼굴 ]</span>
                </div>
                <span className="font-sans text-sm text-slate-500">소피</span>
              </div>

              {step >= 4 && (
                <div className="absolute bottom-6 right-6 w-32 h-24 bg-white rounded-lg shadow-md border border-slate-200 flex items-center justify-center animate-fade-in">
                  <span className="text-[10px] text-slate-400 text-center px-2">[ 빛바랜 편지 클로즈업 ]</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-6 bg-white py-6 border-t border-slate-200">
              <button className="p-4 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors"><Mic size={22} /></button>
              <button className="p-4 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors"><Video size={22} /></button>
              <button className="p-4 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors"><Volume2 size={22} /></button>
              <button className="p-4 bg-red-500 hover:bg-red-600 rounded-full text-white transition-colors shadow-md"><PhoneOff size={22} /></button>
            </div>
          </div>
        )}
      </div>

      {step >= 5 && (
        <div className="absolute inset-0 bg-white flex flex-col items-center justify-center px-10 text-center animate-fade-in z-20">
          <p className="text-slate-800 font-serif text-xl md:text-2xl leading-relaxed max-w-xl mb-10">
            "그는 실존한 적이 없었다. 그러나 그가 전한 마지막 말은, 진짜였다."
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            처음으로 돌아가기
          </button>
        </div>
      )}
    </div>
  );
};

const DeveloperScreenSelector: React.FC<{
  currentScreen: ScreenName;
  goTo: (day: number, screen: ScreenName) => void;
  resetProgress: () => void;
  sufficientClueScore: boolean;
  onToggleClueScoreTest: () => void;
}> = ({ currentScreen, goTo, resetProgress, sufficientClueScore, onToggleClueScoreTest }) => {
  const screens: {label: string, id: ScreenName, d: number}[] = [
    { label: 'Title', id: 'Title', d: 0 }, { label: 'Day 0 Cutscene', id: 'Day0Cutscene', d: 0 }, { label: 'Prologue', id: 'Prologue', d: 0 },
    { label: 'Day 1 Dialogue', id: 'Dialogue', d: 1 }, { label: 'Day 1 Exploration', id: 'Exploration', d: 1 },
    { label: 'Day 2 Dialogue', id: 'Dialogue', d: 2 }, { label: 'Chat (Day 5)', id: 'Chat', d: 5 },
    { label: 'Video Call', id: 'VideoCall', d: 5 }, { label: 'Glitch Effect', id: 'Glitch', d: 3 },
    { label: 'Flashback', id: 'Flashback', d: 2 },
    { label: 'Day 4 Exploration', id: 'Exploration', d: 4 },
    { label: 'Day 4 · 선택', id: 'Day4Choice', d: 4 },
    { label: 'Day 5 · 선택', id: 'Day5Selection', d: 5 },
    { label: 'Ending A (새장)', id: 'EndingA', d: 0 },
    { label: 'Ending B (트루엔딩)', id: 'EndingB', d: 0 },
  ];

  return (
    <div className="absolute right-0 top-1/2 -translate-y-1/2 bg-black/80 p-2 border border-neutral-700 rounded-l-lg z-[100] max-w-[150px] max-h-[80vh] overflow-y-auto">
      <div className="text-xs font-bold text-amber-500 mb-2 px-1 border-b border-neutral-700 pb-1 text-center">Dev Panel</div>
      <div className="flex flex-col gap-1">
        {screens.map(s => (
          <button
            key={s.label}
            onClick={() => goTo(s.d, s.id)}
            className={`px-3 py-2 text-[11px] font-mono rounded text-left truncate transition-colors focus:outline-none focus:ring-1 focus:ring-amber-500 ${currentScreen === s.id ? 'bg-amber-600 text-white font-bold' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700 hover:text-white'}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="mt-4 pt-2 border-t border-neutral-700 flex flex-col gap-1">
         <button
            onClick={resetProgress}
            className="w-full px-2 py-1 text-[10px] bg-red-900/50 hover:bg-red-800 text-red-200 rounded transition-colors"
          >
            [TEST] 진행 상태 초기화
          </button>
          <button
            onClick={onToggleClueScoreTest}
            className="w-full px-2 py-1 text-[10px] bg-blue-900/50 hover:bg-blue-800 text-blue-200 rounded transition-colors"
          >
            [TEST] 실마리 지수: {sufficientClueScore ? '충분 (4+/5)' : '부족'}
          </button>
      </div>
    </div>
  );
};

/* ==========================================
   App State and Routing
========================================== */
export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('Title');
  const [currentDay, setCurrentDay] = useState(0);
  const [inspectClueId, setInspectClueId] = useState<string | null>(null);
  const [clues, setClues] = useState<Clue[]>(INITIAL_CLUES);
  const [prevScreen, setPrevScreen] = useState<ScreenName | null>(null);

  // Game States
  const [firstMemoryText, setFirstMemoryText] = useState("");
  const [day1PhotoFlipped, setDay1PhotoFlipped] = useState(false);
  const [day1RequiredClueComplete, setDay1RequiredClueComplete] = useState(false);

  // 실마리 지수: 5개 단서 중 4개 이상 확보하면 충분한 것으로 판정 (Day5 트루엔딩 분기 조건)
  const sufficientClueScore = clues.filter(c => c.acquired).length >= 4;

  // Handlers
  const openModal = (id: string) => { setInspectClueId(id); setPrevScreen(currentScreen); setCurrentScreen('InspectModal'); };
  const closeModal = () => { setInspectClueId(null); if (prevScreen) setCurrentScreen(prevScreen); };
  const openNotebook = () => { setPrevScreen(currentScreen); setCurrentScreen('MemoryNotebook'); };
  const closeNotebook = () => { if (prevScreen) setCurrentScreen(prevScreen); else setCurrentScreen('Dialogue'); };
  
  const handleAcquireClue = (id: string) => {
    setClues(prev => prev.map(c => c.id === id ? { ...c, acquired: true } : c));
  };

  // day와 screen은 항상 함께 바뀌는 경우가 많아 한 번에 옮겨주는 헬퍼.
  // day를 유지한 채 화면만 바꾸는 전환(모달 열고 닫기 등)은 setCurrentScreen을 직접 쓴다.
  const goTo = (day: number, screen: ScreenName) => {
    setCurrentDay(day);
    setCurrentScreen(screen);
  };

  const goHome = () => goTo(0, 'Title');

  const resetProgress = () => {
    setDay1PhotoFlipped(false);
    setDay1RequiredClueComplete(false);
    setClues(prev => prev.map(c => ({ ...c, acquired: false })));
    goTo(1, 'Exploration');
  };

  const handleDay4Choice = (choice: Day4Choice) => {
    const rule = resolveBranch(DAY4_BRANCH_RULES, choice, undefined, DAY4_FALLBACK_RULE);
    if (rule.unlocksFinalClue) handleAcquireClue('c5');
    goTo(5, rule.target);
  };

  const handleDay5Choice = (choice: Day5Choice) => {
    setCurrentScreen(resolveBranch(DAY5_BRANCH_RULES, choice, { sufficientClueScore }, DAY5_FALLBACK_RULE).target);
  };

  const handleToggleClueScoreTest = () => {
    const shouldFill = !sufficientClueScore;
    setClues(prev => prev.map(c => c.id === 'c1' ? c : { ...c, acquired: shouldFill }));
  };

  const renderScreen = () => {
    switch(currentScreen) {
      case 'Title':
        return <TitleScreen onStartGame={() => setCurrentScreen('Day0Cutscene')} />;
      case 'Day0Cutscene':
        return <Day0CutsceneScreen onComplete={() => setCurrentScreen('Prologue')} />;
      case 'Prologue':
        return <PrologueScreen onComplete={() => goTo(1, 'Dialogue')} />;
      case 'Dialogue':
        return <DialogueScreen 
                 day={currentDay} 
                 dialogueData={currentDay === 1 ? MOCK_DIALOGUE_DAY1 : MOCK_DIALOGUE_DAY2} 
                 onNextScreen={setCurrentScreen}
                 firstMemoryText={firstMemoryText}
                 setFirstMemoryText={setFirstMemoryText}
               />;
      case 'Exploration':
        return <ExplorationScreen
                 day={currentDay}
                 clues={clues}
                 openModal={openModal}
                 openNotebook={openNotebook}
                 onTempNextDay={() => goTo(2, 'Dialogue')}
                 day1RequiredClueComplete={day1RequiredClueComplete}
                 onDay4Complete={() => setCurrentScreen('Day4Choice')}
               />;
      case 'InspectModal':
        return (
          <>
            {/* Keep Exploration rendered underneath */}
            <ExplorationScreen
              day={currentDay}
              clues={clues}
              openModal={() => {}}
              openNotebook={openNotebook}
              onTempNextDay={()=>{}}
              day1RequiredClueComplete={day1RequiredClueComplete}
              onDay4Complete={()=>{}}
            />
            <InspectModal 
              clueId={inspectClueId || 'c1'} 
              clues={clues} 
              onClose={closeModal} 
              onAcquire={handleAcquireClue}
              day1PhotoFlipped={day1PhotoFlipped}
              setDay1PhotoFlipped={setDay1PhotoFlipped}
              day1RequiredClueComplete={day1RequiredClueComplete}
              setDay1RequiredClueComplete={setDay1RequiredClueComplete}
            />
          </>
        );
      case 'Chat':
        return <ChatScreen initialMessages={MOCK_MESSAGES} />;
      case 'VideoCall':
        return <VideoCallScreen />;
      case 'MemoryNotebook':
        return (
          <>
            <DialogueScreen 
            day={currentDay} 
            dialogueData={MOCK_DIALOGUE_DAY1} 
            onNextScreen={()=>{}}
            firstMemoryText="" 
            setFirstMemoryText={()=>{}} />
            <MemoryNotebookScreen clues={clues} onClose={closeNotebook} />
          </>
        );
      case 'Flashback':
        return <FlashbackScreen onClose={() => setCurrentScreen('Exploration')} />;
      case 'Glitch':
        return <GlitchScreen />;
      case 'Day4Choice':
        return <Day4ChoiceScreen onChoice={handleDay4Choice} />;
      case 'Day5Selection':
        return <Day5SelectionScreen onChoice={handleDay5Choice} sufficientClueScore={sufficientClueScore} />;
      case 'EndingA':
        return <EndingAScreen onLoopBack={resetProgress} />;
      case 'EndingB':
        return <EndingBScreen />;
      default:
        return <div className="p-10 text-white">Error: Unknown Screen</div>;
    }
  };

  return (
    <GameViewport>
      {/* Dynamic Global Styles */}
      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fade-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes flash { 0% { background-color: white; opacity: 1; } 100% { background-color: transparent; opacity: 0; } }
        @keyframes glitch-1 { 
          0% { clip-path: inset(20% 0 80% 0); transform: translate(-2px, 2px); }
          20% { clip-path: inset(60% 0 10% 0); transform: translate(2px, -2px); }
          40% { clip-path: inset(40% 0 50% 0); transform: translate(2px, 2px); }
          60% { clip-path: inset(80% 0 5% 0); transform: translate(-2px, -2px); }
          80% { clip-path: inset(10% 0 70% 0); transform: translate(2px, -2px); }
          100% { clip-path: inset(30% 0 50% 0); transform: translate(-2px, 2px); }
        }
        @keyframes glitch-2 { 
          0% { clip-path: inset(10% 0 60% 0); transform: translate(2px, -2px); }
          20% { clip-path: inset(30% 0 20% 0); transform: translate(-2px, 2px); }
          40% { clip-path: inset(70% 0 10% 0); transform: translate(-2px, -2px); }
          60% { clip-path: inset(20% 0 50% 0); transform: translate(2px, 2px); }
          80% { clip-path: inset(50% 0 30% 0); transform: translate(-2px, 2px); }
          100% { clip-path: inset(5% 0 80% 0); transform: translate(2px, -2px); }
        }
        @keyframes scanline { 0% { transform: translateY(-100vh); } 100% { transform: translateY(100vh); } }
        @keyframes unstable-glow {
          0%, 100% { box-shadow: 0 0 30px rgba(245,158,11,0.6); }
          30% { box-shadow: 0 0 5px rgba(245,158,11,0.1); }
          45% { box-shadow: 0 0 25px rgba(245,158,11,0.5); }
          60% { box-shadow: 0 0 2px rgba(245,158,11,0.05); }
          80% { box-shadow: 0 0 20px rgba(245,158,11,0.4); }
        }
        .animate-unstable-glow { animation: unstable-glow 1.8s infinite; }
        .perspective-1000 { perspective: 1000px; }
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,191,0,0.3); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,191,0,0.5); }
      `}</style>

      {/* Game UI Layer */}
      <GameHeader day={currentDay} theme={currentScreen === 'Chat' ? 'light' : 'dark'} openNotebook={openNotebook} goHome={goHome} />

      {/* Current Screen Layer */}
      {renderScreen()}
      
      {/* Dev Tools Layer */}
      <DeveloperScreenSelector
        currentScreen={currentScreen}
        goTo={goTo}
        resetProgress={resetProgress}
        sufficientClueScore={sufficientClueScore}
        onToggleClueScoreTest={handleToggleClueScoreTest}
      />
    </GameViewport>
  );
}