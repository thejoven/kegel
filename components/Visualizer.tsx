import React, { useEffect, useRef } from 'react';
import { ExercisePhase } from '../types';

interface VisualizerProps {
  phase: ExercisePhase;
  progress: number;
  timeLeft: number;
}

const Visualizer: React.FC<VisualizerProps> = ({ phase, progress, timeLeft }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Animation state refs
  const stateRef = useRef({
    currentRadius: 0,
    targetRadius: 0,
    rotationOffset: 0,
    particles: [] as {x: number, y: number, r: number, vx: number, vy: number, alpha: number, color: string}[],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Gemini-inspired particle colors
    const particleColors = ['#A8C7FA', '#D3E3FD', '#E8DEF8', '#F3E5F5', '#C4EED0'];

    // Initialize particles
    if (stateRef.current.particles.length === 0) {
      for(let i=0; i<120; i++) { 
        stateRef.current.particles.push({
          x: (Math.random() - 0.5) * window.innerWidth,
          y: (Math.random() - 0.5) * window.innerHeight,
          r: Math.random() * 2.5,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          alpha: Math.random(),
          color: particleColors[Math.floor(Math.random() * particleColors.length)]
        });
      }
    }

    let animationFrameId: number;

    const render = () => {
      // 1. Setup Canvas sizing
      const parent = canvas.parentElement;
      if (parent) {
        const rect = parent.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
        }
        ctx.resetTransform();
        ctx.scale(dpr, dpr);
      }

      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);
      const centerX = width / 2;
      const centerY = height / 2;
      
      // Clear screen (allowing background CSS to show through if transparent, but we draw glow)
      ctx.clearRect(0, 0, width, height);
      
      // 2. Targets & Gemini Colors
      const maxRadius = Math.min(width, height) * 0.38; 
      
      let targetRadiusPercent = 0.5;
      
      // Gradients definition
      let colorStart = '#ffffff';
      let colorEnd = '#ffffff';
      let rgbGlow = '255, 255, 255'; // For box-shadow like effects

      const time = Date.now();
      const breathe = Math.sin(time / 2000) * 0.04; 

      if (phase === ExercisePhase.WORK) {
        // Tension: Squeeze In
        const startTighten = 0.85;
        const endTighten = 0.15;
        const linearProgress = startTighten - (progress * (startTighten - endTighten));
        const tensionPulse = Math.sin(time / 150) * 0.02;

        targetRadiusPercent = linearProgress + tensionPulse;

        // Gemini "Idea/Action" colors (Blue -> Purple)
        colorStart = '#7c3aed'; // Violet 600
        colorEnd = '#3b82f6';   // Blue 500
        rgbGlow = '124, 58, 237';
      } else if (phase === ExercisePhase.REST) {
        // Relax: Expand Out
        targetRadiusPercent = 0.85 + (breathe * 2.0); 
        
        // Gemini "Calm" colors (Cyan -> Teal)
        colorStart = '#2dd4bf'; // Teal 400
        colorEnd = '#06b6d4';   // Cyan 500
        rgbGlow = '45, 212, 191';
      } else if (phase === ExercisePhase.PREPARE) {
        targetRadiusPercent = 0.5 + breathe;
        colorStart = '#facc15'; // Yellow
        colorEnd = '#fb923c';   // Orange
        rgbGlow = '250, 204, 21';
      } else if (phase === ExercisePhase.COMPLETED) {
        targetRadiusPercent = 0.5 + breathe;
        colorStart = '#10b981'; // Emerald
        colorEnd = '#34d399';   
        rgbGlow = '16, 185, 129';
      } else {
        // IDLE
        targetRadiusPercent = 0.5 + breathe;
        colorStart = '#94a3b8';
        colorEnd = '#64748b';
        rgbGlow = '148, 163, 184';
      }

      const targetRadius = maxRadius * targetRadiusPercent;

      // 3. Update Physics
      const lerpSpeed = phase === ExercisePhase.WORK ? 0.15 : 0.03;
      stateRef.current.currentRadius += (targetRadius - stateRef.current.currentRadius) * lerpSpeed;
      stateRef.current.rotationOffset += 0.0005;

      let jitterX = 0;
      let jitterY = 0;
      if (phase === ExercisePhase.WORK) {
          let intensity = progress > 0.7 ? 2.0 : 0.5; 
          jitterX = (Math.random() - 0.5) * intensity;
          jitterY = (Math.random() - 0.5) * intensity;
      }

      // 4. Drawing
      
      // Ambient Glow
      const glowGradient = ctx.createRadialGradient(centerX, centerY, stateRef.current.currentRadius * 0.8, centerX, centerY, width * 0.8);
      glowGradient.addColorStop(0, `rgba(${rgbGlow}, 0.0)`);
      glowGradient.addColorStop(0.3, `rgba(${rgbGlow}, 0.08)`);
      glowGradient.addColorStop(1, `rgba(${rgbGlow}, 0.0)`);
      ctx.fillStyle = glowGradient;
      ctx.fillRect(0, 0, width, height);

      // Particles
      stateRef.current.particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          
          if (phase === ExercisePhase.WORK) {
             // Suck particles in slightly during work
             const dx = p.x;
             const dy = p.y; // relative to center 0,0 (wait, p is relative to center? no logic above is relative to 0)
             // Logic correction: p.x is offset from center
             p.x = p.x * 0.99;
             p.y = p.y * 0.99;
          } else {
             p.x = p.x * 1.002;
             p.y = p.y * 1.002;
          }

          const boundary = Math.max(width, height) * 0.6;
          if (p.x > boundary) p.x = -boundary;
          if (p.x < -boundary) p.x = boundary;
          if (p.y > boundary) p.y = -boundary;
          if (p.y < -boundary) p.y = boundary;

          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha * (phase === ExercisePhase.WORK ? 0.6 : 0.3);
          ctx.beginPath();
          ctx.arc(centerX + p.x, centerY + p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
      });
      ctx.globalAlpha = 1;

      // --- Main Rings ---
      const progressRadius = maxRadius + 30;
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + (Math.PI * 2 * progress);

      // Gradient for ring
      const ringGradient = ctx.createLinearGradient(centerX - progressRadius, centerY - progressRadius, centerX + progressRadius, centerY + progressRadius);
      ringGradient.addColorStop(0, colorStart);
      ringGradient.addColorStop(1, colorEnd);

      // Background Ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, progressRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Active Ring
      if (progress > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(centerX, centerY, progressRadius, startAngle, endAngle);
          ctx.strokeStyle = ringGradient;
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.shadowColor = `rgba(${rgbGlow}, 0.6)`;
          ctx.shadowBlur = 20;
          ctx.stroke();
          ctx.restore();
          
          // Tip
          const tipX = centerX + Math.cos(endAngle) * progressRadius;
          const tipY = centerY + Math.sin(endAngle) * progressRadius;
          ctx.fillStyle = '#fff';
          ctx.shadowColor = `rgba(${rgbGlow}, 1)`;
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
      }

      // --- Central Organic Shape (Iris) ---
      ctx.save();
      ctx.translate(centerX + jitterX, centerY + jitterY);
      ctx.rotate(stateRef.current.rotationOffset);

      const numLines = 32;
      const innerRadius = stateRef.current.currentRadius;
      
      // Gradient Lines
      const lineGradient = ctx.createRadialGradient(0, 0, innerRadius, 0, 0, maxRadius);
      lineGradient.addColorStop(0, `rgba(${rgbGlow}, 0.8)`);
      lineGradient.addColorStop(0.5, `rgba(${rgbGlow}, 0.1)`);
      lineGradient.addColorStop(1, `rgba(${rgbGlow}, 0)`);

      ctx.strokeStyle = lineGradient;
      ctx.lineWidth = 2;
      
      for(let i=0; i<numLines; i++) {
          const angle = (i / numLines) * Math.PI * 2;
          // Organic curve effect
          const curveOffset = Math.sin(time/1000 + i) * 10;

          const x1 = Math.cos(angle) * innerRadius;
          const y1 = Math.sin(angle) * innerRadius;
          
          const x2 = Math.cos(angle + 0.3) * (maxRadius + curveOffset);
          const y2 = Math.sin(angle + 0.3) * (maxRadius + curveOffset);

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.bezierCurveTo(
              Math.cos(angle + 0.1) * (innerRadius + 50), Math.sin(angle + 0.1) * (innerRadius + 50),
              Math.cos(angle + 0.2) * (maxRadius - 50), Math.sin(angle + 0.2) * (maxRadius - 50),
              x2, y2
          );
          ctx.stroke();
      }

      // Central Void
      ctx.fillStyle = '#000'; // Deep black center
      ctx.beginPath();
      ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Rim
      ctx.strokeStyle = ringGradient;
      ctx.lineWidth = 3;
      ctx.shadowColor = `rgba(${rgbGlow}, 0.8)`;
      ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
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
    <div className="absolute inset-0 w-full h-full">
        <canvas 
            ref={canvasRef} 
            className="w-full h-full block"
        />
        {/* Central Overlay Text */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
             <div className="flex flex-col items-center justify-center z-10">
            {phase === ExercisePhase.COMPLETED ? (
                <div className="text-emerald-400 scale-150 drop-shadow-[0_0_25px_rgba(52,211,153,0.8)] animate-in zoom-in duration-500">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
            ) : (
                <div className="flex flex-col items-center">
                    <span className={`text-6xl md:text-8xl font-bold tracking-tighter tabular-nums transition-colors duration-300 drop-shadow-2xl ${phase === ExercisePhase.WORK && timeLeft < 2.5 ? 'text-white' : 'text-white/90'}`}>
                        {phase === ExercisePhase.IDLE ? "" : Math.ceil(timeLeft)}
                    </span>
                    {phase === ExercisePhase.IDLE && (
                         <span className="text-white/50 text-lg font-light tracking-widest uppercase">等待开始</span>
                    )}
                </div>
            )}
          </div>
        </div>
    </div>
  );
};

export default Visualizer;