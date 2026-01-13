import React, { useState, useEffect } from 'react';
import { RainGrid } from './components/RainGrid';
import { Waveform } from './components/Waveform';
import { AudioSettings } from './types';
import { audioEngine, EngineState } from './services/audioEngine';

export default function App() {
  const [videoSource, setVideoSource] = useState<string | MediaStream | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  
  // Generative Engine Status
  const [engineState, setEngineState] = useState<EngineState>({
      section: 'WAITING',
      chord: '--',
      bpm: 0,
      energy: '---'
  });

  const [settings, setSettings] = useState<AudioSettings>({
    sensitivity: 85,
    volume: 0.6,
    decay: 1.5
  });

  useEffect(() => {
    // Subscribe to the audio engine updates
    const unsubscribe = audioEngine.subscribe((state) => {
        setEngineState(state);
    });
    return () => unsubscribe();
  }, []);

  const stopCamera = () => {
    if (videoSource instanceof MediaStream) {
        videoSource.getTracks().forEach(track => track.stop());
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    stopCamera();
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoSource(url);
      if (!isPlaying) {
         handlePlay();
      }
    }
  };

  const handleCameraFeed = async () => {
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "environment"
        }, 
        audio: false 
      });
      setVideoSource(stream);
      if (!isPlaying) {
         handlePlay();
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please ensure camera permissions are granted.");
    }
  };

  const handlePlay = async () => {
    if (!audioEngine.isReady) {
        setIsAudioLoading(true);
        await audioEngine.init();
        setIsAudioLoading(false);
    }
    setIsPlaying(true);
    audioEngine.play();
  };

  const togglePlay = async () => {
    if (!isPlaying) {
        await handlePlay();
    } else {
        setIsPlaying(false);
        audioEngine.pause();
    }
  };

  const updateSetting = (key: keyof AudioSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    if (key === 'volume') {
      audioEngine.setVolume(value);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#050505] text-neutral-200 font-sans selection:bg-white/10 flex flex-col">
      
      {/* --- HEADER --- */}
      <header className="flex-none h-16 flex items-center justify-between px-6 border-b border-[#1a1a1a] relative">
        <div className="flex items-center gap-3 z-10">
           <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-500 shadow-[0_0_8px_rgba(74,222,128,0.5)]' : 'bg-neutral-600'}`}></div>
           <h1 className="text-[10px] font-bold tracking-[0.3em] text-white/90 uppercase">Rain Tones</h1>
        </div>
        
        {/* --- GENERATIVE ENGINE HUD --- */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-12 pointer-events-none opacity-60">
             <div className="flex flex-col items-center gap-1">
                 <span className="text-[9px] font-mono text-[#444] tracking-widest uppercase">MOOD</span>
                 <span className="text-[10px] font-mono font-medium text-neutral-300 tracking-wider">{engineState.section}</span>
             </div>
             <div className="flex flex-col items-center gap-1">
                 <span className="text-[9px] font-mono text-[#444] tracking-widest uppercase">CHORD</span>
                 <span className="text-[10px] font-mono font-medium text-neutral-300 tracking-wider">{engineState.chord}</span>
             </div>
             <div className="flex flex-col items-center gap-1">
                 <span className="text-[9px] font-mono text-[#444] tracking-widest uppercase">ENERGY</span>
                 <span className="text-[10px] font-mono font-medium text-neutral-300 tracking-wider">{engineState.energy}</span>
             </div>
              <div className="flex flex-col items-center gap-1">
                 <span className="text-[9px] font-mono text-[#444] tracking-widest uppercase">BPM</span>
                 <span className="text-[10px] font-mono font-medium text-neutral-300 tracking-wider">{engineState.bpm}</span>
             </div>
        </div>

        <div className="flex items-center gap-4 z-10">
            {/* Real-time Waveform Display */}
            <Waveform />
            
            {isAudioLoading && (
                <span className="text-[10px] font-mono text-amber-500 animate-pulse">LOADING INSTRUMENTS...</span>
            )}
            <button 
            onClick={togglePlay}
            disabled={isAudioLoading}
            className="
                flex items-center justify-center w-8 h-8 rounded-full 
                bg-[#111] border border-[#333]
                hover:border-white/40 hover:text-white
                transition-all duration-200 
                text-neutral-500 disabled:opacity-50 disabled:cursor-not-allowed
            "
            >
            {isPlaying ? (
                <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            ) : (
                <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            )}
            </button>
        </div>
      </header>

      {/* --- SUB-HEADER --- */}
      <div className="flex-none flex justify-center pt-8 pb-4">
          <h2 className="text-xl md:text-2xl font-mono font-medium tracking-wide text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] text-center">
              Rain Created this, just gave it an Instrument
          </h2>
      </div>

      {/* --- MAIN DASHBOARD --- */}
      <main className="flex-grow w-full p-6 overflow-hidden">
         <RainGrid 
            videoSource={videoSource} 
            isPlaying={isPlaying} 
            settings={settings}
         />
      </main>

      {/* --- FOOTER CONTROLS --- */}
      <footer className="flex-none h-20 bg-[#050505] border-t border-[#1a1a1a] px-8 flex items-center justify-between">
            
        {/* Left: Sources */}
        <div className="flex items-center gap-4">
            {/* Load Source */}
            <label className="
                group flex items-center gap-3 px-4 py-2 rounded-md
                bg-[#0a0a0a] border border-[#222]
                hover:bg-[#111] hover:border-[#444]
                cursor-pointer transition-all duration-200
            ">
                <svg className="w-3 h-3 text-neutral-500 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                <span className="text-[10px] font-bold text-neutral-400 group-hover:text-white uppercase tracking-[0.15em] transition-colors">Load Source</span>
                <input type="file" accept="video/*" className="hidden" onChange={handleFileUpload} />
            </label>
            
            {/* Camera Feed */}
            <button 
                onClick={handleCameraFeed}
                className="
                group flex items-center gap-3 px-4 py-2 rounded-md
                bg-[#0a0a0a] border border-[#222]
                hover:bg-[#111] hover:border-[#444]
                cursor-pointer transition-all duration-200
            ">
                <svg className="w-3 h-3 text-neutral-500 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                <span className="text-[10px] font-bold text-neutral-400 group-hover:text-white uppercase tracking-[0.15em] transition-colors">Camera Feed</span>
            </button>
        </div>

        {/* Right: Sliders */}
        <div className="flex items-center gap-12">
            
            {/* Sensitivity */}
            <div className="flex flex-col gap-2 w-32 group">
                <div className="flex justify-between items-center">
                        <label className="text-[9px] uppercase font-bold tracking-widest text-neutral-600 group-hover:text-neutral-400 transition-colors">Sensitivity</label>
                        <span className="text-[9px] font-mono text-neutral-500">{settings.sensitivity}</span>
                </div>
                <input 
                    type="range" 
                    min="1" 
                    max="99" 
                    value={settings.sensitivity} 
                    onChange={(e) => updateSetting('sensitivity', Number(e.target.value))}
                    className="w-full accent-neutral-400 h-1 bg-[#1a1a1a] rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-neutral-400 [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:bg-white"
                />
            </div>

                {/* Persistence */}
                <div className="flex flex-col gap-2 w-32 group">
                <div className="flex justify-between items-center">
                        <label className="text-[9px] uppercase font-bold tracking-widest text-neutral-600 group-hover:text-neutral-400 transition-colors">Persistence</label>
                        <span className="text-[9px] font-mono text-neutral-500">{settings.decay.toFixed(1)}</span>
                </div>
                <input 
                    type="range" 
                    min="0.1" 
                    max="5.0" 
                    step="0.1"
                    value={settings.decay} 
                    onChange={(e) => updateSetting('decay', Number(e.target.value))}
                    className="w-full accent-neutral-400 h-1 bg-[#1a1a1a] rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-neutral-400 [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:bg-white"
                />
            </div>

                {/* Audio Level */}
                <div className="flex flex-col gap-2 w-32 group">
                <div className="flex justify-between items-center">
                        <label className="text-[9px] uppercase font-bold tracking-widest text-neutral-600 group-hover:text-neutral-400 transition-colors">Audio Level</label>
                        <span className="text-[9px] font-mono text-neutral-500">{Math.round(settings.volume * 100)}%</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.01"
                    value={settings.volume} 
                    onChange={(e) => updateSetting('volume', Number(e.target.value))}
                    className="w-full accent-neutral-400 h-1 bg-[#1a1a1a] rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-neutral-400 [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:bg-white"
                />
            </div>
        </div>
      </footer>
    </div>
  );
}