
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { audioEngine } from '../services/audioEngine';
import { AudioSettings } from '../types';

interface RainGridProps {
  videoSource: string | MediaStream | null;
  isPlaying: boolean;
  settings: AudioSettings;
}

// Configuration for the Block Matrix Look
const CELL_SIZE = 14; 
const GRID_GAP = 1;
const BLOCK_SIZE = CELL_SIZE - GRID_GAP;

export const RainGrid: React.FC<RainGridProps> = ({ videoSource, isPlaying, settings }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const processingCanvasRef = useRef<HTMLCanvasElement>(null);

  const prevFrameData = useRef<Uint8ClampedArray | null>(null);
  const animationFrameId = useRef<number>();
  
  // Track video timing to sync motion detection with actual frame updates
  const lastVideoTime = useRef<number>(-1);
  
  // Motion State for trailing effects
  const motionGrid = useRef<Float32Array>(new Float32Array(0)); 
  // Buffer for calculations
  const motionBuffer = useRef<Float32Array>(new Float32Array(0));
  // Track audio triggers for visual feedback
  const audioTriggerGrid = useRef<Uint8Array>(new Uint8Array(0));

  // Dimensions
  const [gridDim, setGridDim] = useState({ cols: 0, rows: 0 });

  const frameTick = useRef<number>(0);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  useEffect(() => {
    setIsVideoLoaded(false);
    
    const video = videoRef.current;
    if (video) {
        // Handle both File URL (string) and Camera Feed (MediaStream)
        if (videoSource instanceof MediaStream) {
            video.srcObject = videoSource;
            video.src = "";
        } else if (typeof videoSource === 'string') {
            video.src = videoSource;
            video.srcObject = null;
        } else {
            video.removeAttribute('src');
            video.srcObject = null;
        }
        video.load();
    }

    prevFrameData.current = null;
    motionGrid.current = new Float32Array(0);
    motionBuffer.current = new Float32Array(0);
    audioTriggerGrid.current = new Uint8Array(0);
    lastVideoTime.current = -1;
  }, [videoSource]);

  useEffect(() => {
    if (isPlaying) {
      audioEngine.play();
      if (videoRef.current && isVideoLoaded) {
          videoRef.current.play().catch(() => {});
      }
    } else {
      audioEngine.pause();
      if (videoRef.current) videoRef.current.pause();
    }
  }, [isPlaying, isVideoLoaded]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setIsVideoLoaded(true);
      if (isPlaying) videoRef.current.play().catch(console.error);
    }
  };

  const processFrame = useCallback(() => {
    // Keep the loop running
    animationFrameId.current = requestAnimationFrame(processFrame);
    
    frameTick.current++;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const pCanvas = processingCanvasRef.current;

    if (!video || !canvas || !pCanvas) return;
    if (!videoSource || !isVideoLoaded) return;

    // Check if video is actually playing/ready
    if (video.paused || video.ended) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    const pCtx = pCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx || !pCtx) return;

    // --- 1. Dynamic Grid Sizing ---
    const container = canvas.parentElement;
    if (container && (canvas.width !== container.clientWidth || canvas.height !== container.clientHeight)) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        
        const cols = Math.floor(canvas.width / CELL_SIZE);
        const rows = Math.floor(canvas.height / CELL_SIZE);
        
        setGridDim({ cols, rows });
        motionGrid.current = new Float32Array(cols * rows);
        motionBuffer.current = new Float32Array(cols * rows);
        audioTriggerGrid.current = new Uint8Array(cols * rows);
        prevFrameData.current = null; // Reset prev data on resize
        
        pCanvas.width = cols;
        pCanvas.height = rows;
        return; // Skip this frame to let state update
    }

    const { cols, rows } = gridDim;
    if (cols === 0 || rows === 0) return;

    // --- 2. Frame Synchronization ---
    const currentVideoTime = video.currentTime;
    const isNewFrame = Math.abs(currentVideoTime - lastVideoTime.current) > 0.005; // ~200fps cap
    
    if (isNewFrame) {
        lastVideoTime.current = currentVideoTime;
        pCtx.drawImage(video, 0, 0, cols, rows);
    }

    const currentPixels = pCtx.getImageData(0, 0, cols, rows).data;
    const prevPixels = prevFrameData.current;
    const motion = motionGrid.current;
    const buffer = motionBuffer.current;
    const triggers = audioTriggerGrid.current;

    // --- 3. Motion Detection & Physics ---
    // Threshold calculation: 
    // Sensitivity 100 -> Threshold ~5 (Very sensitive)
    // Sensitivity 1 -> Threshold ~100 (Only big changes)
    const threshold = Math.max(5, 120 - settings.sensitivity * 1.1); 
    
    // Decay Factor:
    // Low persistence setting -> faster decay (smaller factor)
    // High persistence -> slower decay (larger factor)
    const decayFactor = 0.5 + (settings.decay / 5.0) * 0.45;
    
    const numCells = cols * rows;

    // Clear old triggers
    if (isNewFrame) triggers.fill(0);

    let frameTotalMotion = 0; 
    let triggeredNotesCount = 0; 

    // Update Motion Grid
    for (let i = 0; i < numCells; i++) {
        // Apply decay first
        let mVal = motion[i] * decayFactor;
        
        if (isNewFrame && prevPixels) {
            const pIdx = i * 4;
            const r = currentPixels[pIdx];
            const g = currentPixels[pIdx + 1];
            const b = currentPixels[pIdx + 2];

            const pr = prevPixels[pIdx];
            const pg = prevPixels[pIdx + 1];
            const pb = prevPixels[pIdx + 2];
            
            // Fast Euclidean distance approximation
            const dr = r - pr;
            const dg = g - pg;
            const db = b - pb;
            // Weighted for human eye perception (Red 0.299, Green 0.587, Blue 0.114)
            const dist = Math.sqrt(dr*dr*0.299 + dg*dg*0.587 + db*db*0.114);

            if (dist > threshold) {
                // Calculate nuance: 
                // We want the impulse to reflect HOW fast/bright the change was.
                // excess is how much we are over the threshold.
                const excess = dist - threshold;
                
                // Normalizer: 150 is a somewhat arbitrary "max expected change" for a rain drop
                const normalizedForce = Math.min(1.0, excess / 100);
                
                // Impulse is sharper now. 
                // We use Math.max to ensure a bright flash overrides a fading trail immediately.
                const impulse = normalizedForce * 1.5;
                mVal = Math.min(1.0, Math.max(mVal, impulse));
                
                frameTotalMotion += normalizedForce;

                // Visual Flash & Audio Trigger
                // Use a slightly higher threshold for audio to prevent noise triggering music constantly
                if (normalizedForce > 0.3 && Math.random() < 0.15) { 
                     triggers[i] = 1;

                     // Trigger Sound (Throttle to max 4 per frame to be musical)
                     if (triggeredNotesCount < 4) {
                         const col = i % cols;
                         const row = Math.floor(i / cols);
                         // Normalize coordinates 0-1
                         audioEngine.triggerRainDrop(col / cols, row / rows);
                         triggeredNotesCount++;
                     }
                }
            }
        }
        
        // Hard cutoff for cleanliness
        if (mVal < 0.005) mVal = 0;
        buffer[i] = mVal;
    }

    // --- 4. Update Audio Engine Volume based on Frame Motion ---
    if (isNewFrame) {
        // Normalize global motion
        // Lowered denominator from 0.05 to 0.025 to allow Rain (which is sparse) to hit higher energy levels
        const activityRatio = Math.min(1.0, frameTotalMotion / (numCells * 0.025));
        audioEngine.setMotion(activityRatio);

        if (!prevFrameData.current) {
            prevFrameData.current = new Uint8ClampedArray(currentPixels);
        } else {
            prevFrameData.current.set(currentPixels);
        }
    }

    // Step B: Diffusion (Heat Spread)
    // SIGNIFICANTLY REDUCED DIFFUSION
    // To match rain accurately, we want pixels to stay mostly where they are.
    // We only diffuse slightly to anti-alias the movement, not to blur it.
    for (let i = 0; i < numCells; i++) {
        // Simple 1-pass copy for performance if no diffusion needed
        // but we add a tiny bit of vertical smear for rain effect? 
        // No, let's keep it sharp as requested ("accurate").
        
        if (buffer[i] === 0) {
            motion[i] = 0;
            continue;
        }

        const col = i % cols;
        const row = Math.floor(i / cols);

        // Very minimal diffusion (0.02) just to soften edges
        const left = col > 0 ? buffer[i - 1] : 0;
        const right = col < cols - 1 ? buffer[i + 1] : 0;
        const top = row > 0 ? buffer[i - cols] : 0;
        const bottom = row < rows - 1 ? buffer[i + cols] : 0;
        
        const neighborAvg = (left + right + top + bottom) * 0.25;
        
        // 98% Retain original pixel, 2% diffuse
        motion[i] = buffer[i] * 0.98 + neighborAvg * 0.02;
    }

    // --- 5. Render Grid ---
    
    // Clear Background
    ctx.fillStyle = '#050505'; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // --- DRAW GRID LINES ---
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)'; 
    ctx.lineWidth = 1;

    // Vertical Lines
    for (let x = 0; x <= canvas.width; x += CELL_SIZE) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, canvas.height);
    }

    // Horizontal Lines
    for (let y = 0; y <= canvas.height; y += CELL_SIZE) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(canvas.width, y + 0.5);
    }
    ctx.stroke();


    // PASS 1: Base Layer (Inactive Pixels)
    // Draw the source video content dimly
    ctx.globalCompositeOperation = 'source-over';
    
    for (let i = 0; i < numCells; i++) {
        const pIdx = i * 4;
        const r = currentPixels[pIdx];
        const g = currentPixels[pIdx + 1];
        const b = currentPixels[pIdx + 2];
        
        // Skip total darkness
        if (r < 10 && g < 10 && b < 10) continue;

        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = col * CELL_SIZE;
        const y = row * CELL_SIZE;

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.2)`;
        ctx.fillRect(x + 1, y + 1, BLOCK_SIZE, BLOCK_SIZE);
    }

    // PASS 2: Active Motion Layer
    // Use 'screen' or 'lighter' to make motion pop
    ctx.globalCompositeOperation = 'screen'; 

    for (let i = 0; i < numCells; i++) {
        const mVal = motion[i];
        const isTriggered = triggers[i] === 1;

        if (mVal <= 0.01 && !isTriggered) continue;

        const pIdx = i * 4;
        let r = currentPixels[pIdx];
        let g = currentPixels[pIdx + 1];
        let b = currentPixels[pIdx + 2];

        // Color Logic:
        // Use the actual pixel color, but boost saturation/brightness for active motion.
        // This ensures "direct reflection" of the video.
        
        const boost = 1.0 + (mVal * 2.0); // Up to 3x brightness boost
        r = Math.min(255, r * boost);
        g = Math.min(255, g * boost);
        b = Math.min(255, b * boost);

        // If it's very dark but moving (shadow motion), give it a fallback tint
        if (r < 40 && g < 40 && b < 40) {
            r += 40; g += 40; b += 50; 
        }

        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = col * CELL_SIZE;
        const y = row * CELL_SIZE;

        // Draw Cell
        if (isTriggered) {
            // Flash White/Cyan on trigger
            ctx.fillStyle = "rgba(220, 255, 255, 1.0)";
            ctx.fillRect(x + 1, y + 1, BLOCK_SIZE, BLOCK_SIZE);
            
            // Crosshair Effect
            const cx = x + CELL_SIZE/2;
            const cy = y + CELL_SIZE/2;
            
            ctx.fillStyle = "rgba(255,255,255,0.8)";
            ctx.fillRect(x - 2, cy - 0.5, CELL_SIZE + 4, 1);
            ctx.fillRect(cx - 0.5, y - 2, 1, CELL_SIZE + 4);

        } else {
            // Normal Motion Trail
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1.0, mVal)})`;
            ctx.fillRect(x + 1, y + 1, BLOCK_SIZE, BLOCK_SIZE);
        }
    }

    ctx.globalCompositeOperation = 'source-over';

  }, [settings, isVideoLoaded, videoSource, gridDim]);

  useEffect(() => {
    animationFrameId.current = requestAnimationFrame(processFrame);
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [processFrame]);

  return (
    <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {/* LEFT: VISUALIZER */}
      <div className="relative w-full h-full bg-[#020202] border border-[#222] rounded-lg overflow-hidden flex items-center justify-center shadow-2xl group">
        
        <div className="absolute top-5 left-5 z-20 pointer-events-none select-none">
            <h2 className="text-[10px] font-mono font-bold text-[#888] tracking-[0.2em] mb-1 group-hover:text-cyan-500 transition-colors duration-500">VISUAL_MATRIX_PROCESSOR</h2>
            <div className="text-[9px] font-mono text-[#666] tracking-widest">
                RES: {gridDim.cols}x{gridDim.rows} // SYNC: {videoRef.current ? 'LOCKED' : 'WAITING'}
            </div>
        </div>
        
        {videoSource ? (
            <canvas ref={canvasRef} className="w-full h-full object-contain" />
        ) : (
             <div className="flex flex-col items-center justify-center text-neutral-800 gap-3">
                 <div className="w-12 h-12 border border-neutral-800 flex items-center justify-center relative">
                    <div className="absolute w-full h-full bg-neutral-800 opacity-20 animate-pulse"></div>
                    <span className="font-mono text-xl opacity-40">+</span>
                 </div>
                 <span className="text-[9px] font-mono tracking-[0.3em] text-neutral-700">NO_SIGNAL</span>
            </div>
        )}
      </div>

      {/* RIGHT: INPUT SOURCE */}
      <div className="relative w-full h-full bg-[#050505] border border-[#1a1a1a] rounded-lg overflow-hidden flex items-center justify-center shadow-xl">
         
         <div className="absolute top-5 left-5 z-20 pointer-events-none select-none">
            <h2 className="text-[10px] font-mono font-bold text-[#666] tracking-[0.2em] mb-1">SOURCE_BUFFER</h2>
            <div className="text-[9px] font-mono text-[#444] tracking-widest">RAW_INPUT // H.264</div>
        </div>

        <div className="absolute inset-0 z-10 pointer-events-none opacity-40 bg-[radial-gradient(circle_at_center,transparent_0%,#000_150%)]" />

        {videoSource ? (
            <video
                ref={videoRef}
                className="w-full h-full object-contain opacity-50 grayscale-[0.3] contrast-125 transition-opacity duration-500"
                muted
                playsInline
                loop
                onLoadedMetadata={handleLoadedMetadata}
            />
        ) : (
            <div className="flex flex-col items-center justify-center text-neutral-800 gap-2">
                 <span className="text-[9px] font-mono tracking-widest text-neutral-700">WAITING FOR UPLOAD</span>
                 <div className="h-[1px] w-12 bg-neutral-900"></div>
            </div>
        )}
      </div>

      <canvas ref={processingCanvasRef} className="hidden" />
    </div>
  );
};
