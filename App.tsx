import React, { useState, useEffect } from 'react';
import Visualizer from './components/Visualizer';
import Controls from './components/Controls';
import { useKegelEngine } from './hooks/useKegelEngine';
import { ExercisePhase, ExerciseSettings } from './types';
import { Settings, Info, Activity } from 'lucide-react';
// @ts-ignore
import confetti from 'canvas-confetti';

const App: React.FC = () => {
  const [settings, setSettings] = useState<ExerciseSettings>({
    workDuration: 5,
    restDuration: 5,
    cycles: 5
  });

  const { phase, timeLeft, currentCycle, totalCycles, isActive, start, stop } = useKegelEngine(settings);

  // Calculate progress for the visualizer (0 to 1)
  let progress = 0;
  if (phase === ExercisePhase.PREPARE) {
    progress = 1 - (timeLeft / 3);
  } else if (phase === ExercisePhase.WORK) {
    // Fill up during work
    progress = 1 - (timeLeft / settings.workDuration);
  } else if (phase === ExercisePhase.REST) {
    // Empty during rest
    progress = 1 - (timeLeft / settings.restDuration);
  }

  const [showSettings, setShowSettings] = useState(false);
  const [completionShake, setCompletionShake] = useState(false);

  // Trigger vibration and confetti effect on completion
  useEffect(() => {
    if (phase === ExercisePhase.COMPLETED) {
      setCompletionShake(true);
      if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 100]); // Victory pattern

      // 1. Center Burst
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#10b981', '#f43f5e', '#3b82f6', '#ffffff'],
        disableForReducedMotion: true
      });

      // 2. Fireworks effect for 2.5 seconds
      const duration = 2500;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 50 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // since particles fall down, start a bit higher than random
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
      
      const timer = setTimeout(() => setCompletionShake(false), 1000); 
      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
  }, [phase]);

  // Text feedback
  const getFeedbackText = () => {
    switch (phase) {
      case ExercisePhase.IDLE: return "Kegel Flow";
      case ExercisePhase.PREPARE: return "Prepare...";
      case ExercisePhase.WORK: 
        if (timeLeft < 2.5) return "HOLD TIGHT!!";
        if (timeLeft < 4) return "Keep squeezing!";
        return "Contract";
      case ExercisePhase.REST: return "Relax...";
      case ExercisePhase.COMPLETED: return "Session Complete";
      default: return "";
    }
  };

  const getSubText = () => {
      if (phase === ExercisePhase.WORK && timeLeft < 2.5) return "Almost there!";
      if (phase === ExercisePhase.WORK) return "Pull muscles upward";
      if (phase === ExercisePhase.REST) return "Release all tension";
      if (phase === ExercisePhase.IDLE) return "Pelvic Floor Trainer";
      return "";
  }

  return (
    <div className={`min-h-screen bg-[#0f0f0f] text-neutral-200 flex flex-col items-center justify-center p-4 relative overflow-hidden selection:bg-rose-500/30 ${completionShake ? 'animate-shake' : ''}`}>
      
      {/* CSS for custom shake animation */}
      <style>{`
        @keyframes subtle-shake {
          0% { transform: translate(0, 0); }
          10% { transform: translate(-5px, -5px); }
          20% { transform: translate(5px, 5px); }
          30% { transform: translate(-5px, 5px); }
          40% { transform: translate(5px, -5px); }
          50% { transform: translate(-3px, 0px); }
          60% { transform: translate(3px, 0px); }
          70% { transform: translate(0px, 3px); }
          80% { transform: translate(0px, -3px); }
          90% { transform: translate(-1px, 1px); }
          100% { transform: translate(0, 0); }
        }
        .animate-shake {
          animation: subtle-shake 0.8s cubic-bezier(.36,.07,.19,.97) both;
        }
      `}</style>

      {/* Settings Modal/Overlay */}
      {showSettings && (
         <div className="absolute inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-[#1a1a1a] p-6 rounded-2xl w-full max-w-sm border border-neutral-800 shadow-2xl">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-white border-b border-neutral-800 pb-4">
                    <Settings size={20} /> Settings
                </h3>
                
                <div className="space-y-6">
                    <div>
                        <div className="flex justify-between mb-2">
                             <label className="text-xs text-neutral-400 font-bold uppercase tracking-wider">Work (Squeeze)</label>
                             <span className="text-rose-400 font-mono text-xs">{settings.workDuration}s</span>
                        </div>
                        <input 
                            type="range" min="3" max="30" step="1"
                            value={settings.workDuration}
                            onChange={(e) => setSettings({...settings, workDuration: parseInt(e.target.value)})}
                            className="w-full accent-rose-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer hover:bg-neutral-700"
                        />
                    </div>
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-xs text-neutral-400 font-bold uppercase tracking-wider">Rest (Relax)</label>
                            <span className="text-emerald-400 font-mono text-xs">{settings.restDuration}s</span>
                        </div>
                        <input 
                            type="range" min="3" max="30" step="1"
                            value={settings.restDuration}
                            onChange={(e) => setSettings({...settings, restDuration: parseInt(e.target.value)})}
                            className="w-full accent-emerald-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer hover:bg-neutral-700"
                        />
                    </div>
                    <div>
                        <div className="flex justify-between mb-2">
                             <label className="text-xs text-neutral-400 font-bold uppercase tracking-wider">Cycles</label>
                             <span className="text-blue-400 font-mono text-xs">{settings.cycles}x</span>
                        </div>
                        <input 
                            type="range" min="3" max="20" step="1"
                            value={settings.cycles}
                            onChange={(e) => setSettings({...settings, cycles: parseInt(e.target.value)})}
                            className="w-full accent-blue-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer hover:bg-neutral-700"
                        />
                    </div>
                </div>

                <button 
                    onClick={() => setShowSettings(false)}
                    className="w-full mt-8 py-3 bg-neutral-100 text-black font-bold rounded-lg hover:bg-white transition-all transform active:scale-95"
                >
                    Save Changes
                </button>
            </div>
         </div>
      )}

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2 opacity-50">
            <Activity size={16} className="text-rose-500" />
            <span className="text-xs font-mono tracking-[0.2em] uppercase">KegelFlow.OS</span>
        </div>
        <button 
            onClick={() => setShowSettings(true)}
            disabled={isActive}
            className={`p-2 rounded-full hover:bg-white/10 transition-colors ${isActive ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
            <Settings size={20} className="text-neutral-400 hover:text-white" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md gap-6 z-10">
        
        {/* Status Text */}
        <div className="h-20 flex flex-col items-center justify-center z-20">
            <div className={`text-4xl sm:text-5xl font-bold tracking-tight transition-all duration-200 text-center ${
                phase === ExercisePhase.WORK ? (timeLeft < 2.5 ? 'text-rose-500 scale-110' : 'text-white') :
                phase === ExercisePhase.REST ? 'text-emerald-400' :
                'text-neutral-200'
            }`}>
                {getFeedbackText()}
            </div>
            <p className={`text-sm mt-2 font-mono tracking-wide transition-colors ${phase === ExercisePhase.WORK ? 'text-rose-400/80' : 'text-neutral-500'}`}>
                {getSubText()}
            </p>
        </div>

        {/* Visualizer Container */}
        <div className="w-80 h-80 sm:w-96 sm:h-96 relative">
            <Visualizer 
                phase={phase} 
                progress={progress} 
                timeLeft={timeLeft} 
            />
        </div>

        {/* Set Counter */}
        <div className={`transition-opacity duration-500 ${isActive && phase !== ExercisePhase.COMPLETED ? 'opacity-100' : 'opacity-0'}`}>
             <div className="flex gap-1">
                 {Array.from({length: totalCycles}).map((_, i) => (
                     <div 
                        key={i} 
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                            i < currentCycle - 1 ? 'w-4 bg-neutral-600' : 
                            i === currentCycle - 1 ? 'w-8 bg-neutral-200' : 
                            'w-2 bg-neutral-800'
                        }`}
                     />
                 ))}
             </div>
        </div>

        {/* Controls */}
        <div className="z-20 mt-2">
            <Controls 
                phase={phase} 
                isActive={isActive} 
                onStart={start} 
                onStop={stop} 
            />
        </div>

      </div>

      {/* Footer Info */}
      <div className="absolute bottom-6 text-neutral-600 text-[10px] flex items-center gap-2 font-mono uppercase tracking-widest opacity-40">
         <span>Biofeedback Visualizer v1.0</span>
      </div>

    </div>
  );
};

export default App;