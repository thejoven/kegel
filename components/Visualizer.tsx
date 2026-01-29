import React, { useEffect, useRef } from 'react';
import { ExercisePhase } from '../types';

interface VisualizerProps {
  phase: ExercisePhase;
  progress: number;
  timeLeft: number;
}

const Visualizer: React.FC<VisualizerProps> = ({ phase, progress, timeLeft }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Animation state refs to persist values across renders without triggering re-renders
  const stateRef = useRef({
    currentRadius: 0,
    targetRadius: 0,
    rotationOffset: 0,
    particles: [] as {x: number, y: number, r: number, vx: number, vy: number, alpha: number}[],
    shakeIntensity: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize particles once
    if (stateRef.current.particles.length === 0) {
      for(let i=0; i<50; i++) {
        stateRef.current.particles.push({
          x: (Math.random() - 0.5) * 300,
          y: (Math.random() - 0.5) * 300,
          r: Math.random() * 1.5,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          alpha: Math.random()
        });
      }
    }

    let animationFrameId: number;

    const render = () => {
      // 1. Setup Canvas sizing for High DPI
      const parent = canvas.parentElement;
      if (parent) {
        const rect = parent.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        // Check if resize is needed
        if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            canvas.style.width = `${rect.width}px`;
            canvas.style.height = `${rect.height}px`;
        }
        ctx.resetTransform();
        ctx.scale(dpr, dpr);
      }

      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);
      const centerX = width / 2;
      const centerY = height / 2;
      
      // Clear screen
      ctx.clearRect(0, 0, width, height);
      
      // 2. Calculate Targets based on Phase
      const maxRadius = Math.min(width, height) * 0.35; // Size of the outer ring
      let targetRadiusPercent = 0.5; // Default idle
      let color = '#525252'; // Neutral
      let rgb = '82, 82, 82'; // RGB base for gradients

      if (phase === ExercisePhase.WORK) {
        // Dynamic tightening based on progress
        const startTighten = 0.85;
        const endTighten = 0.15;
        const linearProgress = startTighten - (progress * (startTighten - endTighten));

        // Add "Breathing/Pulsing" Effect
        const pulse = Math.sin(Date.now() / 150) * 0.035;

        targetRadiusPercent = linearProgress + pulse;

        color = '#ef4444'; // Red-500
        rgb = '239, 68, 68';
      } else if (phase === ExercisePhase.REST) {
        targetRadiusPercent = 0.85; // Wide open
        color = '#4ade80'; // Green-400
        rgb = '74, 222, 128';
      } else if (phase === ExercisePhase.PREPARE) {
        targetRadiusPercent = 0.5;
        color = '#f59e0b'; // Amber
        rgb = '245, 158, 11';
      } else if (phase === ExercisePhase.COMPLETED) {
        targetRadiusPercent = 0.5;
        color = '#3b82f6'; // Blue
        rgb = '59, 130, 246';
      }

      const targetRadius = maxRadius * targetRadiusPercent;

      // 3. Update Physics/State
      const lerpSpeed = phase === ExercisePhase.WORK ? 0.2 : 0.08;
      stateRef.current.currentRadius += (targetRadius - stateRef.current.currentRadius) * lerpSpeed;
      
      // Constant rotation
      stateRef.current.rotationOffset += 0.002;

      // Jitter (Tension) Logic
      let jitterX = 0;
      let jitterY = 0;
      if (phase === ExercisePhase.WORK) {
          let intensity = 0;
          if (progress > 0.5) intensity = 1.0; 
          if (progress > 0.8) intensity = 3.0; 

          jitterX = (Math.random() - 0.5) * intensity;
          jitterY = (Math.random() - 0.5) * intensity;
      }

      // 4. Drawing Logic
      
      // Draw Particles
      stateRef.current.particles.forEach(p => {
          // Move particles
          p.x += p.vx;
          p.y += p.vy;
          
          if (phase === ExercisePhase.WORK) {
             p.x = p.x * 0.98;
             p.y = p.y * 0.98;
          } else if (phase === ExercisePhase.REST) {
             p.x = p.x * 1.01;
             p.y = p.y * 1.01;
          }

          const boundary = maxRadius * 2.5;
          if (p.x > boundary) p.x = -boundary;
          if (p.x < -boundary) p.x = boundary;
          if (p.y > boundary) p.y = -boundary;
          if (p.y < -boundary) p.y = boundary;

          ctx.fillStyle = color;
          ctx.globalAlpha = p.alpha * 0.5;
          ctx.beginPath();
          ctx.arc(centerX + p.x, centerY + p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
      });
      ctx.globalAlpha = 1;

      // --- ZELDA STYLE PROGRESS RING ---
      const progressRadius = maxRadius + 35;
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + (Math.PI * 2 * progress);
      
      // Container Background
      ctx.beginPath();
      ctx.arc(centerX, centerY, progressRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.lineWidth = 16;
      ctx.lineCap = 'butt';
      ctx.stroke();

      // Container Borders
      ctx.beginPath();
      ctx.arc(centerX, centerY, progressRadius - 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(centerX, centerY, progressRadius + 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Active Bar
      if (progress > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(centerX, centerY, progressRadius, startAngle, endAngle);
          ctx.strokeStyle = color;
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          
          ctx.shadowColor = color;
          ctx.shadowBlur = 15;
          ctx.stroke();
          
          ctx.shadowBlur = 0;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.lineWidth = 2;
          ctx.stroke();
          
          ctx.restore();
          
          // Tip Flash
          const tipX = centerX + Math.cos(endAngle) * progressRadius;
          const tipY = centerY + Math.sin(endAngle) * progressRadius;
          
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(tipX, tipY, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
      }

      // Outer Static Ring
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for(let i=0; i<60; i++) {
          const angle = (i / 60) * Math.PI * 2;
          const r1 = maxRadius + 50; 
          const r2 = maxRadius + (i % 5 === 0 ? 65 : 55);
          const x1 = centerX + Math.cos(angle) * r1;
          const y1 = centerY + Math.sin(angle) * r1;
          const x2 = centerX + Math.cos(angle) * r2;
          const y2 = centerY + Math.sin(angle) * r2;
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
      }
      ctx.stroke();

      // Draw The "Iris" / Aperture
      ctx.save();
      ctx.translate(centerX + jitterX, centerY + jitterY);
      ctx.rotate(stateRef.current.rotationOffset);

      // Draw connecting lines (Iris muscle fibers)
      const numLines = 24;
      const innerRadius = stateRef.current.currentRadius;
      
      // Gradient: Bright at innerRadius -> Transparent at maxRadius
      // Using radial gradient centered at (0,0) which matches our context translation
      const lineGradient = ctx.createRadialGradient(0, 0, innerRadius, 0, 0, maxRadius);
      lineGradient.addColorStop(0, `rgba(${rgb}, 0.9)`); // Bright Center
      lineGradient.addColorStop(0.6, `rgba(${rgb}, 0.3)`); // Fade
      lineGradient.addColorStop(1, `rgba(${rgb}, 0)`);   // Transparent Edge

      ctx.strokeStyle = lineGradient;
      ctx.lineWidth = 2;
      
      for(let i=0; i<numLines; i++) {
          const angle = (i / numLines) * Math.PI * 2;
          const x1 = Math.cos(angle) * innerRadius;
          const y1 = Math.sin(angle) * innerRadius;
          const x2 = Math.cos(angle + 0.5) * maxRadius;
          const y2 = Math.sin(angle + 0.5) * maxRadius;

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
      }

      // Draw Inner "Hole" (The Void)
      ctx.globalAlpha = 1;
      ctx.shadowColor = color;
      ctx.shadowBlur = 30;
      
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Outer Boundary Ring
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(0, 0, maxRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
        cancelAnimationFrame(animationFrameId);
    };
  }, [phase, progress, timeLeft]);

  return (
    <div className="w-full h-full flex items-center justify-center relative">
        <canvas 
            ref={canvasRef} 
            className="w-full h-full max-w-[400px] max-h-[400px]"
        />
        {/* Text Overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
             <div className="flex flex-col items-center justify-center">
            {phase === ExercisePhase.COMPLETED ? (
                <div className="text-emerald-500 scale-150 drop-shadow-[0_0_20px_rgba(16,185,129,0.9)] animate-in zoom-in duration-300">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
            ) : (
                <span className={`text-4xl font-bold font-mono tracking-tighter tabular-nums transition-colors duration-300 ${phase === ExercisePhase.WORK && timeLeft < 2.5 ? 'text-white' : 'text-neutral-300'}`}>
                    {phase === ExercisePhase.IDLE ? "START" : Math.ceil(timeLeft)}
                    <span className="text-sm font-light ml-1 text-neutral-500">s</span>
                </span>
            )}
          </div>
        </div>
    </div>
  );
};

export default Visualizer;
