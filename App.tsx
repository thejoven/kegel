import React, { useState, useEffect } from 'react';
import Visualizer from './components/Visualizer';
import Controls from './components/Controls';
import { useKegelEngine } from './hooks/useKegelEngine';
import { ExercisePhase, ExerciseSettings } from './types';
import { Settings, Info, Sparkles } from 'lucide-react';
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
    progress = 1 - (timeLeft / settings.workDuration);
  } else if (phase === ExercisePhase.REST) {
    progress = 1 - (timeLeft / settings.restDuration);
  }

  const [showSettings, setShowSettings] = useState(false);
  const [completionShake, setCompletionShake] = useState(false);

  useEffect(() => {
    if (phase === ExercisePhase.COMPLETED) {
      setCompletionShake(true);
      if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 100]); 

      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#7c3aed', '#3b82f6', '#2dd4bf', '#ffffff'],
        disableForReducedMotion: true
      });

      const timer = setTimeout(() => setCompletionShake(false), 1000); 
      return () => clearTimeout(timer);
    }
  }, [phase]);

  const getFeedbackText = () => {
    switch (phase) {
      case ExercisePhase.IDLE: return "骨盆底肌训练";
      case ExercisePhase.PREPARE: return "准备...";
      case ExercisePhase.WORK: 
        if (timeLeft < 2.5) return "坚持住!!";
        return "收缩";
      case ExercisePhase.REST: return "放松...";
      case ExercisePhase.COMPLETED: return "训练完成";
      default: return "";
    }
  };

  const getSubText = () => {
      if (phase === ExercisePhase.WORK && timeLeft < 2.5) return "最后冲刺!";
      if (phase === ExercisePhase.WORK) return "向上提拉肌肉";
      if (phase === ExercisePhase.REST) return "彻底释放压力";
      if (phase === ExercisePhase.IDLE) return "科学强化核心肌群";
      return "";
  }

  // Gemini-style Background: Deep space black/blue
  return (
    <div className={`fixed inset-0 w-full h-full overflow-hidden bg-[#050505] text-white font-sans selection:bg-purple-500/30 ${completionShake ? 'animate-shake' : ''}`}>
      
      {/* Background Gradient Mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,#1e1b4b,transparent_70%)] opacity-60"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,#111827,transparent_70%)]"></div>

      <style>{`
        @keyframes subtle-shake {
          0% { transform: translate(0, 0); }
          10% { transform: translate(-3px, -3px); }
          20% { transform: translate(3px, 3px); }
          30% { transform: translate(-3px, 3px); }
          40% { transform: translate(3px, -3px); }
          50% { transform: translate(-2px, 0px); }
          60% { transform: translate(2px, 0px); }
          100% { transform: translate(0, 0); }
        }
        .animate-shake { animation: subtle-shake 0.8s cubic-bezier(.36,.07,.19,.97) both; }
      `}</style>

      {/* Visualizer Background Layer */}
      <div className="absolute inset-0 z-0">
          <Visualizer phase={phase} progress={progress} timeLeft={timeLeft} />
      </div>

      {/* Settings Modal */}
      {showSettings && (
         <div className="absolute inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="bg-neutral-900/90 p-8 rounded-3xl w-full max-w-sm border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                <h3 className="text-xl font-bold mb-8 flex items-center gap-3 text-white border-b border-white/10 pb-4">
                    <Settings size={20} className="text-purple-400" /> 设置
                </h3>
                
                <div className="space-y-8">
                    <div>
                        <div className="flex justify-between mb-3">
                             <label className="text-sm text-neutral-400 font-medium">收缩 (秒)</label>
                             <span className="text-purple-400 font-mono text-sm">{settings.workDuration}s</span>
                        </div>
                        <input 
                            type="range" min="3" max="30" step="1"
                            value={settings.workDuration}
                            onChange={(e) => setSettings({...settings, workDuration: parseInt(e.target.value)})}
                            className="w-full h-1.5 bg-neutral-700 rounded-full appearance-none cursor-pointer accent-purple-500"
                        />
                    </div>
                    <div>
                        <div className="flex justify-between mb-3">
                            <label className="text-sm text-neutral-400 font-medium">放松 (秒)</label>
                            <span className="text-cyan-400 font-mono text-sm">{settings.restDuration}s</span>
                        </div>
                        <input 
                            type="range" min="3" max="30" step="1"
                            value={settings.restDuration}
                            onChange={(e) => setSettings({...settings, restDuration: parseInt(e.target.value)})}
                            className="w-full h-1.5 bg-neutral-700 rounded-full appearance-none cursor-pointer accent-cyan-500"
                        />
                    </div>
                    <div>
                        <div className="flex justify-between mb-3">
                             <label className="text-sm text-neutral-400 font-medium">循环次数</label>
                             <span className="text-white font-mono text-sm">{settings.cycles}x</span>
                        </div>
                        <input 
                            type="range" min="3" max="20" step="1"
                            value={settings.cycles}
                            onChange={(e) => setSettings({...settings, cycles: parseInt(e.target.value)})}
                            className="w-full h-1.5 bg-neutral-700 rounded-full appearance-none cursor-pointer accent-white"
                        />
                    </div>
                </div>

                <button 
                    onClick={() => setShowSettings(false)}
                    className="w-full mt-10 py-3.5 bg-white text-black font-bold rounded-xl hover:bg-neutral-200 transition-all transform active:scale-95"
                >
                    保存设置
                </button>
            </div>
         </div>
      )}

      {/* Header UI Layer */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20 pointer-events-none">
        <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-purple-400" />
            <span className="text-sm font-medium tracking-widest uppercase text-white/70">Kegel Flow</span>
        </div>
        <button 
            onClick={() => setShowSettings(true)}
            disabled={isActive}
            className={`pointer-events-auto p-3 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-sm transition-all ${isActive ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
            <Settings size={20} className="text-white/80" />
        </button>
      </div>

      {/* Main Content UI Layer */}
      <div className="absolute inset-0 flex flex-col items-center justify-between py-24 z-10 pointer-events-none">
        
        {/* Top Text Feedback */}
        <div className="flex flex-col items-center space-y-2 mt-8">
            <h1 className={`text-4xl md:text-5xl font-bold tracking-tight text-center drop-shadow-lg transition-all duration-500 ${
                phase === ExercisePhase.WORK ? 'text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-white to-purple-300' :
                phase === ExercisePhase.REST ? 'text-cyan-100' :
                'text-white'
            }`}>
                {getFeedbackText()}
            </h1>
            <p className="text-base md:text-lg text-white/60 tracking-wide font-light">
                {getSubText()}
            </p>
        </div>

        {/* This spacer pushes the controls to bottom while keeping text at top, 
            Visualizer is fixed in background */}
        <div className="flex-1"></div>

        {/* Bottom Controls & Indicators */}
        <div className="flex flex-col items-center gap-8 w-full max-w-md pointer-events-auto pb-8">
            
            {/* Cycle Indicators */}
            <div className={`flex gap-1.5 transition-opacity duration-500 ${isActive && phase !== ExercisePhase.COMPLETED ? 'opacity-100' : 'opacity-0'}`}>
                 {Array.from({length: totalCycles}).map((_, i) => (
                     <div 
                        key={i} 
                        className={`h-1.5 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(255,255,255,0.2)] ${
                            i < currentCycle - 1 ? 'w-4 bg-white/30' : 
                            i === currentCycle - 1 ? 'w-8 bg-white' : 
                            'w-2 bg-white/10'
                        }`}
                     />
                 ))}
            </div>

            <Controls 
                phase={phase} 
                isActive={isActive} 
                onStart={start} 
                onStop={stop} 
            />

            {/* Twitter Link */}
            <a 
                href="https://x.com/thejoven_com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white/40 hover:text-white/70 text-sm transition-colors duration-200 mt-4"
            >
                @thejoven_com
            </a>
        </div>
      </div>
    </div>
  );
};

export default App;