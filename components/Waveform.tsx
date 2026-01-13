
import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../services/audioEngine';

export const Waveform = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const data = audioEngine.getWaveformData();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (data) {
        ctx.beginPath();
        ctx.lineWidth = 2; // Thicker line
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; // Bright white

        const sliceWidth = canvas.width / data.length;
        let x = 0;
        
        for(let i = 0; i < data.length; i++) {
          const v = data[i];
          // Scale the amplitude slightly to fill the larger height better
          const y = (v * 0.4 + 0.5) * canvas.height; 
          if(i===0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();
      }
      
      animId = requestAnimationFrame(render);
    };
    render();

    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="w-32 h-12 flex items-center justify-center pointer-events-none">
       <canvas ref={canvasRef} width={128} height={48} />
    </div>
  );
};
