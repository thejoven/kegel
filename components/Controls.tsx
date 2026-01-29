import React from 'react';
import { ExercisePhase } from '../types';
import { Play, Square, RefreshCcw } from 'lucide-react';

interface ControlsProps {
  phase: ExercisePhase;
  isActive: boolean;
  onStart: () => void;
  onStop: () => void;
}

const Controls: React.FC<ControlsProps> = ({ phase, isActive, onStart, onStop }) => {
  if (phase === ExercisePhase.COMPLETED) {
     return (
        <button
          onClick={onStop}
          className="flex items-center gap-2 px-8 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-full transition-all duration-300 shadow-lg border border-neutral-700"
        >
          <RefreshCcw size={20} />
          <span>Reset</span>
        </button>
     )
  }

  return (
    <div className="flex gap-4">
      {!isActive ? (
        <button
          onClick={onStart}
          className="flex items-center gap-2 px-8 py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(225,29,72,0.4)] font-medium text-lg hover:scale-105 active:scale-95"
        >
          <Play size={24} fill="currentColor" />
          <span>Start Training</span>
        </button>
      ) : (
        <button
          onClick={onStop}
          className="flex items-center gap-2 px-8 py-4 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-full transition-all duration-300 border border-neutral-700"
        >
          <Square size={20} fill="currentColor" />
          <span>Stop</span>
        </button>
      )}
    </div>
  );
};

export default Controls;
