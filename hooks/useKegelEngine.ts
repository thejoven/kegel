import { useState, useEffect, useRef, useCallback } from 'react';
import { ExercisePhase, ExerciseSettings } from '../types';
import { audioService } from '../utils/audio';
import { speak } from '../utils/speech';

export const useKegelEngine = (settings: ExerciseSettings) => {
  const [phase, setPhase] = useState<ExercisePhase>(ExercisePhase.IDLE);
  const [timeLeft, setTimeLeft] = useState(0);
  const [currentCycle, setCurrentCycle] = useState(1);
  const [isActive, setIsActive] = useState(false);

  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const durationRef = useRef<number>(0);
  
  // Refs to access latest state inside interval callback without stale closures
  const phaseRef = useRef(phase);
  const currentCycleRef = useRef(currentCycle);
  const settingsRef = useRef(settings);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { currentCycleRef.current = currentCycle; }, [currentCycle]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsActive(false);
    setPhase(ExercisePhase.IDLE);
    setTimeLeft(0);
    setCurrentCycle(1);
    window.speechSynthesis.cancel();
  }, []);

  const completeSession = useCallback(() => {
     if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsActive(false);
    setPhase(ExercisePhase.COMPLETED);
    audioService.playComplete();
    speak("Session complete. Great job.");
  }, []);

  const startPhase = useCallback((newPhase: ExercisePhase, duration: number) => {
    setPhase(newPhase);
    setTimeLeft(duration);
    durationRef.current = duration;
    startTimeRef.current = Date.now();
    
    // Audio/Speech cues
    if (newPhase === ExercisePhase.PREPARE) {
        speak("Ready to start.");
    } else if (newPhase === ExercisePhase.WORK) {
        audioService.playWorkStart();
        speak("Tighten");
    } else if (newPhase === ExercisePhase.REST) {
        audioService.playRestStart();
        speak("Relax");
    }
  }, []);

  const tick = useCallback(() => {
    const now = Date.now();
    const elapsed = (now - startTimeRef.current) / 1000;
    const remaining = Math.max(0, durationRef.current - elapsed);
    
    setTimeLeft(remaining);

    if (remaining <= 0) {
      // Transition Logic using Refs to avoid stale closures
      const currentPhase = phaseRef.current;
      const cycle = currentCycleRef.current;
      const s = settingsRef.current;

      if (currentPhase === ExercisePhase.PREPARE) {
          startPhase(ExercisePhase.WORK, s.workDuration);
      } else if (currentPhase === ExercisePhase.WORK) {
          startPhase(ExercisePhase.REST, s.restDuration);
      } else if (currentPhase === ExercisePhase.REST) {
          if (cycle < s.cycles) {
              setCurrentCycle(c => c + 1);
              startPhase(ExercisePhase.WORK, s.workDuration);
          } else {
              completeSession();
          }
      }
    } else {
         // Audio tick for countdown
         if (Math.ceil(remaining) <= 3 && Math.ceil(remaining) !== Math.ceil(remaining + 0.1)) {
             audioService.playTick();
         }
    }
  }, [startPhase, completeSession]);

  const start = useCallback(() => {
    setIsActive(true);
    setCurrentCycle(1);
    startPhase(ExercisePhase.PREPARE, 3);
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = window.setInterval(tick, 50);
  }, [tick, startPhase]);

  const pause = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsActive(false);
    window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return {
    phase,
    timeLeft,
    currentCycle,
    totalCycles: settings.cycles,
    isActive,
    start,
    stop,
    pause
  };
};
