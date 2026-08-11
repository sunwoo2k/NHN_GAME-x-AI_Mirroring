import { useRef, useState } from 'react';
import type { ScreenName } from './game/screenTypes';
import type {
  ChatMessage,
  MemoryCorrectionDecision,
} from './game/types';
import { DAY1_MEMORY_CHOICES, MOCK_DIALOGUE_DAY1 } from './data/day1';
import { createDay2Dialogue, DAY2_MEMORY_CHOICES } from './data/day2';
import { createDay3Dialogue } from './data/day3';
import { DAY4_DIALOGUE_LINES } from './data/day4';
import { DAY5_DIALOGUE_LINES } from './data/day5';
import type { Day5Choice } from './data/day5';
import { INITIAL_CLUES } from './data/clues';
import { GameViewport } from './components/common/GameViewport';
import { GameHeader } from './components/common/GameHeader';
import { DeveloperScreenSelector } from './components/developer/DeveloperScreenSelector';
import { TitleScreen } from './screens/title/TitleScreen';
import { Day0CutsceneScreen } from './screens/day0/Day0CutsceneScreen';
import { PrologueScreen } from './screens/prologue/PrologueScreen';
import { Day1DialogueScreen } from './screens/day1/Day1DialogueScreen';
import { Day2DialogueScreen } from './screens/day2/Day2DialogueScreen';
import { Day3DialogueScreen } from './screens/day3/Day3DialogueScreen';
import { Day4DialogueScreen } from './screens/day4/Day4DialogueScreen';
import { Day5DialogueScreen } from './screens/day5/Day5DialogueScreen';
import { Day1ExplorationScreen } from './screens/day1/Day1ExplorationScreen';
import { Day2ExplorationScreen } from './screens/day2/Day2ExplorationScreen';
import { Day3ExplorationScreen } from './screens/day3/Day3ExplorationScreen';
import { Day4ExplorationScreen } from './screens/day4/Day4ExplorationScreen';
import { Day1InspectModal } from './screens/day1/Day1InspectModal';
import { Day2InspectModal } from './screens/day2/Day2InspectModal';
import { Day3InspectModal } from './screens/day3/Day3InspectModal';
import type { Day3FrameSide } from './screens/day3/Day3InspectModal';
import { Day4InspectModal } from './screens/day4/Day4InspectModal';
import { Day4MemoryComparison } from './screens/day4/Day4MemoryComparison';
import { Day5SelectionScreen } from './screens/day5/Day5SelectionScreen';
import { ChatScreen } from './screens/shared/ChatScreen';
import { VideoCallScreen } from './screens/shared/VideoCallScreen';
import { MemoryNotebookScreen } from './screens/shared/MemoryNotebookScreen';
import { FlashbackScreen } from './screens/shared/FlashbackScreen';
import { GlitchScreen } from './screens/shared/GlitchScreen';
import { EndingCageScreen } from './screens/ending/EndingCageScreen';
import { EndingTruthScreen } from './screens/ending/EndingTruthScreen';
import { createDay1ChatInitialMessages } from './data/ai/day1';

/* ==========================================
   App State and Routing
========================================== */
export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('Title');
  const [currentDay, setCurrentDay] = useState(0);
  const [inspectClueId, setInspectClueId] = useState<string | null>(null);
  const [clues, setClues] = useState(INITIAL_CLUES);
  const [prevScreen, setPrevScreen] = useState<ScreenName | null>(null);

  // Game States
  // The selected memory's ID is the source of truth (matches the AI game
  // state shape in the spec: selectedMemoryIds keyed by day). Display text
  // for scripted dialogue (Day2/Day3) is derived from the ID below instead
  // of being stored redundantly, so nothing ever needs to reverse-match a
  // label back to an ID.
  const [selectedDay1MemoryId, setSelectedDay1MemoryId] = useState<string | null>(null);
  const [selectedDay2MemoryId, setSelectedDay2MemoryId] = useState<string | null>(null);
  const [day1PhotoFlipped, setDay1PhotoFlipped] = useState(false);
  const [day1RequiredClueComplete, setDay1RequiredClueComplete] = useState(false);
  const [day2RequiredClueComplete, setDay2RequiredClueComplete] = useState(false);
  const [day3FrameSide, setDay3FrameSide] = useState<Day3FrameSide>('front');
  const [day3RequiredClueComplete, setDay3RequiredClueComplete] = useState(false);
  const [day3MemoryDecision, setDay3MemoryDecision] =
    useState<MemoryCorrectionDecision | null>(null);
  const [day4PrescriptionRevealed, setDay4PrescriptionRevealed] = useState(false);
  const [day4RequiredClueComplete, setDay4RequiredClueComplete] = useState(false);
  const [day4MemoryComparisonOpen, setDay4MemoryComparisonOpen] = useState(false);
  const day4MemoryDecisionRef = useRef<MemoryCorrectionDecision | null>(null);
  // Day-scoped AI chat history, owned here (not by ChatScreen) so leaving
  // and re-entering the chat during the same day keeps prior messages.
  const [chatHistoryByDay, setChatHistoryByDay] = useState<
    Partial<Record<number, ChatMessage[]>>
  >({});

  const selectedDay1Memory = DAY1_MEMORY_CHOICES.find(
    (choice) => choice.id === selectedDay1MemoryId,
  );
  const selectedDay2Memory = DAY2_MEMORY_CHOICES.find(
    (choice) => choice.id === selectedDay2MemoryId,
  );
  const firstMemoryText = selectedDay1Memory?.label ?? '';
  const day3Dialogue = createDay3Dialogue(day3MemoryDecision);

  // Handlers
  const openModal = (id: string) => { setInspectClueId(id); setPrevScreen(currentScreen); setCurrentScreen('InspectModal'); };
  const closeModal = () => { setInspectClueId(null); if (prevScreen) setCurrentScreen(prevScreen); };
  const openNotebook = () => { setPrevScreen(currentScreen); setCurrentScreen('MemoryNotebook'); };
  const closeNotebook = () => { if (prevScreen) setCurrentScreen(prevScreen); else setCurrentScreen('Dialogue'); };

  const handleAcquireClue = (id: string) => {
    setClues(prev => prev.map(c => c.id === id ? { ...c, acquired: true } : c));
  };

  const goHome = () => {
    setCurrentScreen('Title');
    setCurrentDay(0);
    setSelectedDay1MemoryId(null);
    setSelectedDay2MemoryId(null);
    setDay3MemoryDecision(null);
    setDay4MemoryComparisonOpen(false);
    day4MemoryDecisionRef.current = null;
    setChatHistoryByDay({});
  };

  const handleDay5Choice = (choice: Day5Choice) => {
    setCurrentScreen(choice === 'face' ? 'EndingTruth' : 'EndingCage');
  };

  // Dev-panel only: jump straight to a day/screen or clue inspector.
  const setDay = setCurrentDay;
  const setScreen = setCurrentScreen;
  const openInspectScreen = (day: number, clueId: string) => {
    setCurrentDay(day);
    setInspectClueId(clueId);
    setPrevScreen('Exploration');
    setCurrentScreen('InspectModal');
  };
  const openNotebookScreen = (day: number) => {
    setCurrentDay(day);
    setPrevScreen('Exploration');
    setCurrentScreen('MemoryNotebook');
  };

  const resetDay1State = () => {
    setDay1PhotoFlipped(false);
    setDay1RequiredClueComplete(false);
    setClues((prev) => prev.map((c) => (c.id === 'c1' ? { ...c, acquired: false } : c)));
    setCurrentDay(1);
    setCurrentScreen('Exploration');
  };

  const resetDay2State = () => {
    setSelectedDay2MemoryId(null);
    setDay2RequiredClueComplete(false);
    setClues((prev) => prev.map((c) => (c.id === 'c2' ? { ...c, acquired: false } : c)));
    setCurrentDay(2);
    setCurrentScreen('Exploration');
  };

  const resetDay3State = () => {
    setDay3MemoryDecision(null);
    setDay3FrameSide('front');
    setDay3RequiredClueComplete(false);
    setClues((prev) => prev.map((c) => (c.id === 'c3' ? { ...c, acquired: false } : c)));
    setCurrentDay(3);
    setCurrentScreen('Exploration');
  };

  const resetDay4State = () => {
    setDay4MemoryComparisonOpen(false);
    day4MemoryDecisionRef.current = null;
    setDay4PrescriptionRevealed(false);
    setDay4RequiredClueComplete(false);
    setClues((prev) => prev.map((c) => (c.id === 'c4' ? { ...c, acquired: false } : c)));
    setCurrentDay(4);
    setCurrentScreen('Exploration');
  };

  const resetAllState = () => {
    setSelectedDay1MemoryId(null);
    setSelectedDay2MemoryId(null);
    setDay1PhotoFlipped(false);
    setDay1RequiredClueComplete(false);
    setDay2RequiredClueComplete(false);
    setDay3FrameSide('front');
    setDay3RequiredClueComplete(false);
    setDay3MemoryDecision(null);
    setDay4PrescriptionRevealed(false);
    setDay4RequiredClueComplete(false);
    setDay4MemoryComparisonOpen(false);
    day4MemoryDecisionRef.current = null;
    setChatHistoryByDay({});
    setClues((prev) => prev.map((c) => ({ ...c, acquired: false })));
    setCurrentDay(0);
    setCurrentScreen('Title');
  };

  const renderScreen = () => {
    switch(currentScreen) {
      case 'Title':
        return <TitleScreen onStartGame={() => setCurrentScreen('Prologue')} />;
      case 'Day0Cutscene':
        return <Day0CutsceneScreen onComplete={() => setCurrentScreen('Prologue')} />;
      case 'Prologue':
        return <PrologueScreen onComplete={() => { setCurrentDay(1); setCurrentScreen('Dialogue'); }} />;
      case 'Dialogue':
        if (currentDay === 2) {
          return (
            <Day2DialogueScreen
              dialogueData={createDay2Dialogue(firstMemoryText)}
              onNextScreen={setCurrentScreen}
              selectedMemoryId={selectedDay2MemoryId}
              onSelectMemory={setSelectedDay2MemoryId}
            />
          );
        }

        if (currentDay === 3) {
          return (
            <Day3DialogueScreen
              dialogueData={day3Dialogue}
              onNextScreen={setCurrentScreen}
              selectedMemory={selectedDay1Memory ?? null}
              memoryDecision={day3MemoryDecision}
              onResolveMemory={setDay3MemoryDecision}
            />
          );
        }

        if (currentDay === 4) {
          return (
            <Day4DialogueScreen
              dialogueData={DAY4_DIALOGUE_LINES}
              onNextScreen={setCurrentScreen}
            />
          );
        }

        if (currentDay === 5) {
          return (
            <Day5DialogueScreen
              dialogueData={DAY5_DIALOGUE_LINES}
              onNextScreen={setCurrentScreen}
            />
          );
        }

        return (
          <Day1DialogueScreen
            day={1}
            dialogueData={MOCK_DIALOGUE_DAY1}
            onNextScreen={setCurrentScreen}
            selectedMemoryId={selectedDay1MemoryId}
            onSelectMemory={setSelectedDay1MemoryId}
          />
        );
      case 'Exploration':
        if (currentDay === 2) {
          return (
            <Day2ExplorationScreen
              clues={clues}
              openModal={openModal}
              openNotebook={openNotebook}
              onNextDay={() => {
                setCurrentDay(3);
                setCurrentScreen('Dialogue');
              }}
              day2RequiredClueComplete={day2RequiredClueComplete}
            />
          );
        }

        if (currentDay === 3) {
          return (
            <Day3ExplorationScreen
              clues={clues}
              openModal={openModal}
              openNotebook={openNotebook}
              onNextDay={() => {
                setCurrentDay(4);
                setCurrentScreen('Dialogue');
              }}
              day3RequiredClueComplete={day3RequiredClueComplete}
            />
          );
        }

        if (currentDay === 4) {
          if (day4MemoryComparisonOpen && selectedDay2Memory) {
            return (
              <Day4MemoryComparison
                selectedMemory={selectedDay2Memory}
                onResolve={(decision) => {
                  day4MemoryDecisionRef.current = decision;
                  setDay4MemoryComparisonOpen(false);
                  setCurrentDay(5);
                  setCurrentScreen('Dialogue');
                }}
              />
            );
          }

          return (
            <Day4ExplorationScreen
              clues={clues}
              openModal={openModal}
              openNotebook={openNotebook}
              onNextDay={() => {
                if (selectedDay2Memory) {
                  setDay4MemoryComparisonOpen(true);
                  return;
                }

                setCurrentDay(5);
                setCurrentScreen('Dialogue');
              }}
              day4RequiredClueComplete={day4RequiredClueComplete}
            />
          );
        }

        return (
          <Day1ExplorationScreen
            day={1}
            clues={clues}
            openModal={openModal}
            openNotebook={openNotebook}
            onTempNextDay={() => {
              setCurrentDay(2);
              setCurrentScreen('Dialogue');
            }}
            day1RequiredClueComplete={day1RequiredClueComplete}
          />
        );
      case 'InspectModal':
        if (currentDay === 2) {
          return (
            <>
              <Day2ExplorationScreen
                clues={clues}
                openModal={() => {}}
                openNotebook={openNotebook}
                onNextDay={() => {}}
                day2RequiredClueComplete={day2RequiredClueComplete}
              />
              <Day2InspectModal
                clueId={inspectClueId || 'c2'}
                clues={clues}
                onClose={closeModal}
                onAcquire={handleAcquireClue}
                day2RequiredClueComplete={day2RequiredClueComplete}
                setDay2RequiredClueComplete={setDay2RequiredClueComplete}
              />
            </>
          );
        }

        if (currentDay === 3 || inspectClueId === 'c3') {
          return (
            <>
              <Day3ExplorationScreen
                clues={clues}
                openModal={() => {}}
                openNotebook={openNotebook}
                onNextDay={() => {}}
                day3RequiredClueComplete={day3RequiredClueComplete}
              />
              <Day3InspectModal
                clueId={inspectClueId || 'c3'}
                clues={clues}
                onClose={closeModal}
                onAcquire={handleAcquireClue}
                day3FrameSide={day3FrameSide}
                setDay3FrameSide={setDay3FrameSide}
                day3RequiredClueComplete={day3RequiredClueComplete}
                setDay3RequiredClueComplete={setDay3RequiredClueComplete}
              />
            </>
          );
        }

        if (currentDay === 4 || inspectClueId === 'c4') {
          return (
            <>
              <Day4ExplorationScreen
                clues={clues}
                openModal={() => {}}
                openNotebook={openNotebook}
                onNextDay={() => {}}
                day4RequiredClueComplete={day4RequiredClueComplete}
              />
              <Day4InspectModal
                clueId={inspectClueId || 'c4'}
                clues={clues}
                onClose={closeModal}
                onAcquire={handleAcquireClue}
                day4PrescriptionRevealed={day4PrescriptionRevealed}
                setDay4PrescriptionRevealed={setDay4PrescriptionRevealed}
                day4RequiredClueComplete={day4RequiredClueComplete}
                setDay4RequiredClueComplete={setDay4RequiredClueComplete}
              />
            </>
          );
        }

        return (
          <>
            <Day1ExplorationScreen
              day={1}
              clues={clues}
              openModal={() => {}}
              openNotebook={openNotebook}
              onTempNextDay={() => {}}
              day1RequiredClueComplete={day1RequiredClueComplete}
            />
            <Day1InspectModal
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
      case 'Chat': {
        const chatDay = 1;
        const dayMessages =
          chatHistoryByDay[chatDay] ?? createDay1ChatInitialMessages(firstMemoryText);
        return (
          <ChatScreen
            day={chatDay}
            messages={dayMessages}
            onMessagesChange={(updater) =>
              setChatHistoryByDay((previous) => ({
                ...previous,
                [chatDay]: updater(previous[chatDay] ?? dayMessages),
              }))
            }
            selectedMemoryId={selectedDay1MemoryId}
            clueIds={clues.filter((clue) => clue.acquired).map((clue) => clue.id)}
            suspicionLevel={0}
            onBack={() => setCurrentScreen('Exploration')}
          />
        );
      }
      case 'VideoCall':
        return <VideoCallScreen />;
      case 'MemoryNotebook':
        return (
          <>
            {currentDay === 2 ? (
              <Day2DialogueScreen
                dialogueData={createDay2Dialogue(firstMemoryText)}
                onNextScreen={() => {}}
                selectedMemoryId={selectedDay2MemoryId}
                onSelectMemory={setSelectedDay2MemoryId}
              />
            ) : currentDay === 3 ? (
              <Day3DialogueScreen
                dialogueData={day3Dialogue}
                onNextScreen={() => {}}
                selectedMemory={selectedDay1Memory ?? null}
                memoryDecision={day3MemoryDecision}
                onResolveMemory={setDay3MemoryDecision}
              />
            ) : currentDay === 4 ? (
              <Day4DialogueScreen
                dialogueData={DAY4_DIALOGUE_LINES}
                onNextScreen={() => {}}
              />
            ) : currentDay === 5 ? (
              <Day5DialogueScreen
                dialogueData={DAY5_DIALOGUE_LINES}
                onNextScreen={() => {}}
              />
            ) : (
              <Day1DialogueScreen
                day={1}
                dialogueData={MOCK_DIALOGUE_DAY1}
                onNextScreen={() => {}}
                selectedMemoryId={selectedDay1MemoryId}
                onSelectMemory={setSelectedDay1MemoryId}
              />
            )}
            <MemoryNotebookScreen clues={clues} onClose={closeNotebook} />
          </>
        );
      case 'Flashback':
        return <FlashbackScreen onClose={() => setCurrentScreen('Exploration')} />;
      case 'Glitch':
        return <GlitchScreen />;
      case 'Day5Selection':
        return <Day5SelectionScreen onChoice={handleDay5Choice} />;
      case 'EndingCage':
        return <EndingCageScreen />;
      case 'EndingTruth':
        return <EndingTruthScreen />;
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
        .perspective-1000 { perspective: 1000px; }
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,191,0,0.3); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,191,0,0.5); }
      `}</style>

      {/* Game UI Layer */}
      <GameHeader
        day={currentDay}
        theme={currentScreen === 'Chat' || currentScreen === 'EndingTruth' ? 'light' : 'dark'}
        openNotebook={openNotebook}
        goHome={goHome}
      />

      {/* Current Screen Layer */}
      {renderScreen()}

      {/* Dev Tools Layer */}
      <DeveloperScreenSelector
        currentScreen={currentScreen}
        currentDay={currentDay}
        inspectClueId={inspectClueId}
        setScreen={setScreen}
        setDay={setDay}
        openInspectScreen={openInspectScreen}
        openNotebookScreen={openNotebookScreen}
        resetDay1State={resetDay1State}
        resetDay2State={resetDay2State}
        resetDay3State={resetDay3State}
        resetDay4State={resetDay4State}
        resetAllState={resetAllState}
      />
    </GameViewport>
  );
}
