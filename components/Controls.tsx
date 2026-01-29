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
          className="flex items-center gap-2 px-8 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full transition-all duration-300 border border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.1)]"
        >
          <RefreshCcw size={20} />
          <span>重置</span>
        </button>
     )
  }

  return (
    <div className="flex gap-4">
      {!isActive ? (
        <button
          onClick={onStart}
          className="group relative flex items-center gap-2 px-10 py-4 rounded-full transition-all duration-300 hover:scale-105 active:scale-95 overflow-hidden"
        >
          {/* Gemini Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 opacity-90 group-hover:opacity-100 transition-opacity"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 opacity-0 group-hover:opacity-30 blur-xl transition-opacity"></div>
          
          <span className="relative z-10 text-white font-medium text-lg tracking-wide flex items-center gap-2">
            <Play size={24} fill="currentColor" />
            开始训练
          </span>
        </button>
      ) : (
        <button
          onClick={onStop}
          className="flex items-center gap-2 px-8 py-4 bg-black/40 hover:bg-black/60 backdrop-blur-md text-neutral-300 rounded-full transition-all duration-300 border border-white/10"
        >
          <Square size={20} fill="currentColor" />
          <span>停止</span>
        </button>
      )}
    </div>
  );
};

export default Controls;