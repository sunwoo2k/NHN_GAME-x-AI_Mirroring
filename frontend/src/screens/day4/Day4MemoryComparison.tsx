import React, { useEffect, useState } from 'react';
import { requestMemoryDistortion } from '../../ai/client';
import type { MemoryCorrectionDecision } from '../../game/types';
import {
  DAY4_MEMORY_COMPARISON_EVIDENCE_LABEL,
  DAY4_MEMORY_COMPARISON_EVIDENCE_TEXT,
} from '../../data/day4';
import { MemoryComparisonScreen } from '../shared/MemoryComparisonScreen';

type DistortableMemory = {
  id: string;
  label: string;
  distortionTargetId: string;
  fallbackDistortion: string;
};

export const Day4MemoryComparison: React.FC<{
  selectedMemory: DistortableMemory;
  onResolve: (decision: MemoryCorrectionDecision) => void;
}> = ({ selectedMemory, onResolve }) => {
  const [distortionText, setDistortionText] = useState(
    selectedMemory.fallbackDistortion,
  );

  useEffect(() => {
    setDistortionText(selectedMemory.fallbackDistortion);

    const controller = new AbortController();

    requestMemoryDistortion(
      {
        interaction: 'memory-distortion',
        day: 4,
        memoryId: selectedMemory.id,
        distortionTargetId: selectedMemory.distortionTargetId,
        suspicionLevel: 2,
      },
      controller.signal,
    )
      .then((response) => setDistortionText(response.reply))
      .catch(() => {
        // The authored fallback is already visible. The comparison must remain
        // playable even when the model or local AI proxy is unavailable.
      });

    return () => controller.abort();
  }, [selectedMemory]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#08090c]">
      <MemoryComparisonScreen
        originalText={selectedMemory.label}
        distortedText={distortionText}
        recordLabel="MEMORY RECORD 02"
        evidenceLabel={DAY4_MEMORY_COMPARISON_EVIDENCE_LABEL}
        evidenceText={DAY4_MEMORY_COMPARISON_EVIDENCE_TEXT}
        correctHoldMs={1000}
        onResolve={onResolve}
      />
    </div>
  );
};
