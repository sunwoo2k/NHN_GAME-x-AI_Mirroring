import React, { useState } from 'react';
import type { DialogueLine } from '../../game/types';
import type { ScreenName } from '../../game/screenTypes';
import { CharacterPortrait } from '../../components/dialogue/CharacterPortrait';
import { DialogueBox } from '../../components/dialogue/DialogueBox';

export const Day1DialogueScreen: React.FC<{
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
