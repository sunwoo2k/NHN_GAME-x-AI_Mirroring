import { useState } from 'react';
import type { ScreenName } from './game/screenTypes';
import type { ChatMessage } from './game/types';
import { DAY1_MEMORY_CHOICES, MOCK_DIALOGUE_DAY1 } from './data/day1';
import { createDay2Dialogue } from './data/day2';
import { DAY3_DIALOGUE_LINES } from './data/day3';
import { INITIAL_CLUES } from './data/clues';
import { GameViewport } from './components/common/GameViewport';
import { GameHeader } from './components/common/GameHeader';
import { TitleScreen } from './screens/title/TitleScreen';
import { Day0CutsceneScreen } from './screens/day0/Day0CutsceneScreen';
import { PrologueScreen } from './screens/prologue/PrologueScreen';
import { Day1DialogueScreen } from './screens/day1/Day1DialogueScreen';
import { Day2DialogueScreen } from './screens/day2/Day2DialogueScreen';
import { Day3DialogueScreen } from './screens/day3/Day3DialogueScreen';
import { Day1ExplorationScreen } from './screens/day1/Day1ExplorationScreen';
import { Day2ExplorationScreen } from './screens/day2/Day2ExplorationScreen';
import { Day3ExplorationScreen } from './screens/day3/Day3ExplorationScreen';
import { Day1InspectModal } from './screens/day1/Day1InspectModal';
import { Day2InspectModal } from './screens/day2/Day2InspectModal';
import { Day3InspectModal } from './screens/day3/Day3InspectModal';
import type { Day3FrameSide } from './screens/day3/Day3InspectModal';
import { ChatScreen } from './screens/shared/ChatScreen';
import { VideoCallScreen } from './screens/shared/VideoCallScreen';
import { MemoryNotebookScreen } from './screens/shared/MemoryNotebookScreen';
import { FlashbackScreen } from './screens/shared/FlashbackScreen';
import { GlitchScreen } from './screens/shared/GlitchScreen';
import { TemporaryEndingScreen } from './screens/ending/TemporaryEndingScreen';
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
  const [day1PhotoFlipped, setDay1PhotoFlipped] = useState(false);
  const [day1RequiredClueComplete, setDay1RequiredClueComplete] = useState(false);
  const [day2RequiredClueComplete, setDay2RequiredClueComplete] = useState(false);
  const [day3FrameSide, setDay3FrameSide] = useState<Day3FrameSide>('front');
  const [day3RequiredClueComplete, setDay3RequiredClueComplete] = useState(false);
  // Day-scoped AI chat history, owned here (not by ChatScreen) so leaving
  // and re-entering the chat during the same day keeps prior messages.
  const [chatHistoryByDay, setChatHistoryByDay] = useState<
    Partial<Record<number, ChatMessage[]>>
  >({});

  const selectedDay1Memory = DAY1_MEMORY_CHOICES.find(
    (choice) => choice.id === selectedDay1MemoryId,
  );
  const firstMemoryText = selectedDay1Memory?.label ?? '';

  // Handlers
  const openModal = (id: string) => { setInspectClueId(id); setPrevScreen(currentScreen); setCurrentScreen('InspectModal'); };
  const closeModal = () => { setInspectClueId(null); if (prevScreen) setCurrentScreen(prevScreen); };
  const openNotebook = () => { setPrevScreen(currentScreen); setCurrentScreen('MemoryNotebook'); };
  const closeNotebook = () => { if (prevScreen) setCurrentScreen(prevScreen); else setCurrentScreen('Dialogue'); };

  const handleAcquireClue = (id: string) => {
    setClues(prev => prev.map(c => c.id === id ? { ...c, acquired: true } : c));
  };

  const goHome = () => { setCurrentScreen('Title'); setCurrentDay(0); };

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
            />
          );
        }

        if (currentDay === 3) {
          return (
            <Day3DialogueScreen
              dialogueData={DAY3_DIALOGUE_LINES}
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
                // TODO: once Day4DialogueScreen exists, route here instead of TemporaryEnding
                setCurrentScreen('TemporaryEnding');
              }}
              day3RequiredClueComplete={day3RequiredClueComplete}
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
              />
            ) : currentDay === 3 ? (
              <Day3DialogueScreen
                dialogueData={DAY3_DIALOGUE_LINES}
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
      case 'TemporaryEnding':
        return <TemporaryEndingScreen />;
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
      <GameHeader day={currentDay} theme={currentScreen === 'Chat' ? 'light' : 'dark'} openNotebook={openNotebook} goHome={goHome} />

      {/* Current Screen Layer */}
      {renderScreen()}
    </GameViewport>
  );
}
