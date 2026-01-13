
import * as Tone from 'tone';

// --- CHORD DEFINITIONS ---
// Expanded with more harmonic options
const CHORDS = {
  Em: { name: "Em", root: "E2", notes: ["E3", "G3", "B3", "E4", "G4", "B4"] },
  C: { name: "C", root: "C2", notes: ["C3", "E3", "G3", "C4", "E4", "G4"] },
  G: { name: "G", root: "G2", notes: ["G3", "B3", "D4", "G4", "B4", "D5"] },
  D: { name: "D", root: "D2", notes: ["A3", "D4", "F#4", "A4", "D5", "F#5"] },
  Am: { name: "Am", root: "A1", notes: ["A2", "E3", "A3", "C4", "E4", "A4"] },
  Bm: { name: "Bm", root: "B1", notes: ["B2", "D3", "F#3", "B3", "D4", "F#4"] },
  F: { name: "F", root: "F2", notes: ["F3", "A3", "C4", "F4", "A4", "C5"] },
  Bb: { name: "Bb", root: "Bb1", notes: ["Bb2", "D3", "F3", "Bb3", "D4", "F4"] }, // Borrowed Major

  // --- 7ths & Extensions ---
  Em7: { name: "Em7", root: "E2", notes: ["E3", "G3", "B3", "D4", "G4", "B4"] },
  Em9: { name: "Em9", root: "E2", notes: ["E3", "G3", "B3", "D4", "F#4", "B4"] },
  Cmaj7: { name: "Cmaj7", root: "C2", notes: ["C3", "E3", "G3", "B3", "E4", "G4"] },
  Cadd9: { name: "Cadd9", root: "C2", notes: ["C3", "E3", "G3", "D4", "E4", "G4"] },
  Gmaj7: { name: "Gmaj7", root: "G2", notes: ["G3", "B3", "D4", "F#4", "B4", "D5"] },
  D7: { name: "D7", root: "D2", notes: ["D3", "F#3", "A3", "C4", "D4", "F#4"] },
  Dadd11: { name: "Dadd11", root: "D2", notes: ["A3", "D4", "F#4", "G4", "A4", "D5"] },
  Am7: { name: "Am7", root: "A1", notes: ["A2", "C3", "E3", "G3", "C4", "E4"] },
  Bm7: { name: "Bm7", root: "B1", notes: ["B2", "D3", "F#3", "A3", "D4", "F#4"] },
  Fmaj7: { name: "Fmaj7", root: "F2", notes: ["F3", "A3", "C4", "E4", "A4", "C5"] },
  A7: { name: "A7", root: "A1", notes: ["A2", "C#3", "E3", "G3", "A3", "E4"] },
  B7: { name: "B7", root: "B1", notes: ["B2", "D#3", "F#3", "A3", "B3", "F#4"] },

  // --- Suspended & Power ---
  Dsus2: { name: "Dsus2", root: "D2", notes: ["A3", "D4", "E4", "A4", "D5", "E5"] },
  Dsus4: { name: "Dsus4", root: "D2", notes: ["A3", "D4", "G4", "A4", "D5", "G5"] },
  Asus2: { name: "Asus2", root: "A1", notes: ["A2", "E3", "A3", "B3", "E4", "A4"] },
  Esus4: { name: "Esus4", root: "E2", notes: ["E3", "A3", "B3", "E4", "A4", "B4"] },
  E5: { name: "E5", root: "E1", notes: ["E2", "B2", "E3", "B3", "E4", "B4"] },

  // --- Inversions / Slash ---
  G_B: { name: "G/B", root: "B1", notes: ["B2", "D3", "G3", "B3", "D4", "G4"] },
  D_Fsharp: { name: "D/F#", root: "F#2", notes: ["F#3", "A3", "D4", "F#4", "A4", "D5"] },
  C_E: { name: "C/E", root: "E2", notes: ["E3", "G3", "C4", "E4", "G4", "C5"] },
  Am_G: { name: "Am/G", root: "G1", notes: ["G2", "C3", "E3", "A3", "C4", "E4"] },

  // --- Extended Jazz & Complex Voicings ---
  Cmaj9: { name: "Cmaj9", root: "C2", notes: ["C3", "E3", "G3", "B3", "D4", "G4"] },
  Fmaj9: { name: "Fmaj9", root: "F2", notes: ["F3", "A3", "C4", "E4", "G4", "C5"] },
  Am9: { name: "Am9", root: "A1", notes: ["A2", "C3", "E3", "G3", "B3", "E4"] },
  Dm9: { name: "Dm9", root: "D2", notes: ["D3", "F3", "A3", "C4", "E4", "F4"] },
  G13: { name: "G13", root: "G2", notes: ["G3", "B3", "F4", "A4", "E5", "G5"] },
  Em11: { name: "Em11", root: "E2", notes: ["E3", "G3", "A3", "D4", "F#4", "B4"] },
  Fsharp_m7b5: { name: "F#m7b5", root: "F#2", notes: ["F#3", "A3", "C4", "E4", "A4", "C5"] },
  B7b9: { name: "B7b9", root: "B1", notes: ["B2", "D#3", "F#3", "A3", "C4", "F#4"] },
  E7sharp9: { name: "E7#9", root: "E2", notes: ["E3", "G#3", "D4", "G4", "B4", "E5"] },
  Bbmaj7: { name: "Bbmaj7", root: "Bb1", notes: ["Bb2", "D3", "F3", "A3", "D4", "F4"] },
  Ebmaj7: { name: "Ebmaj7", root: "Eb2", notes: ["Eb3", "G3", "Bb3", "D4", "G4", "Bb4"] },
  Abmaj7: { name: "Abmaj7", root: "Ab2", notes: ["Ab3", "C4", "Eb4", "G4", "C5", "Eb5"] },
};

interface Progression {
    label: string;
    chords: { name: string, root: string, notes: string[] }[];
    tier: 'LOW' | 'MID' | 'HIGH';
    bpmBase: number;
}

// --- EXTENDED PROGRESSION LIBRARY ---
const PROGRESSIONS: Progression[] = [
  // === LOW ENERGY (Atmospheric, Calm, Sad, Slow) ===
  { label: "ETHEREAL", tier: 'LOW', bpmBase: 65, chords: [CHORDS.Em9, CHORDS.Cmaj7, CHORDS.Em9, CHORDS.Asus2] },
  { label: "LAMENT", tier: 'LOW', bpmBase: 60, chords: [CHORDS.Em, CHORDS.D_Fsharp, CHORDS.C_E, CHORDS.Bm] },
  { label: "FLOATING", tier: 'LOW', bpmBase: 70, chords: [CHORDS.Cmaj7, CHORDS.Gmaj7, CHORDS.Em7, CHORDS.Am] },
  { label: "STASIS", tier: 'LOW', bpmBase: 55, chords: [CHORDS.Em, CHORDS.Em, CHORDS.Cmaj7, CHORDS.Cmaj7] },
  { label: "NOSTALGIA", tier: 'LOW', bpmBase: 68, chords: [CHORDS.G, CHORDS.D, CHORDS.Am, CHORDS.C] },
  { label: "RAINY_DAY", tier: 'LOW', bpmBase: 62, chords: [CHORDS.Am, CHORDS.Fmaj7, CHORDS.C, CHORDS.G_B] },
  { label: "SOLITUDE", tier: 'LOW', bpmBase: 54, chords: [CHORDS.Am7, CHORDS.Em7, CHORDS.Fmaj7, CHORDS.Cmaj7] },
  { label: "DREAM", tier: 'LOW', bpmBase: 65, chords: [CHORDS.Cmaj7, CHORDS.Bm, CHORDS.Am_G, CHORDS.G] },
  { label: "ISOLATION", tier: 'LOW', bpmBase: 58, chords: [CHORDS.Em, CHORDS.Bm, CHORDS.Am, CHORDS.Em] },
  { label: "GLOW", tier: 'LOW', bpmBase: 72, chords: [CHORDS.Dadd11, CHORDS.G, CHORDS.Cadd9, CHORDS.D] },

  // === MID ENERGY (Melodic, Flowing, Narrative) ===
  { label: "JOURNEY", tier: 'MID', bpmBase: 85, chords: [CHORDS.Em, CHORDS.C, CHORDS.G, CHORDS.D] },
  { label: "RISING", tier: 'MID', bpmBase: 90, chords: [CHORDS.C, CHORDS.D, CHORDS.Em, CHORDS.G] },
  { label: "BITTERSWEET", tier: 'MID', bpmBase: 82, chords: [CHORDS.Am, CHORDS.Em, CHORDS.G, CHORDS.D] },
  { label: "WANDERING", tier: 'MID', bpmBase: 88, chords: [CHORDS.Em, CHORDS.G, CHORDS.Am, CHORDS.C] },
  { label: "HOPEFUL", tier: 'MID', bpmBase: 95, chords: [CHORDS.Cadd9, CHORDS.G, CHORDS.D, CHORDS.Em7] },
  { label: "MYSTERY", tier: 'MID', bpmBase: 80, chords: [CHORDS.Em, CHORDS.Fmaj7, CHORDS.Am, CHORDS.B7] },
  { label: "RESOLVE", tier: 'MID', bpmBase: 86, chords: [CHORDS.G, CHORDS.D_Fsharp, CHORDS.Em, CHORDS.C] },
  { label: "DRIFT", tier: 'MID', bpmBase: 84, chords: [CHORDS.Am, CHORDS.G, CHORDS.Fmaj7, CHORDS.C] },
  { label: "PULSE", tier: 'MID', bpmBase: 92, chords: [CHORDS.Em, CHORDS.D, CHORDS.C, CHORDS.D] },
  { label: "GOLDEN", tier: 'MID', bpmBase: 85, chords: [CHORDS.Gmaj7, CHORDS.Cmaj7, CHORDS.Am, CHORDS.D7] },

  // === HIGH ENERGY (Intense, Stormy, Driving) ===
  { label: "STORM", tier: 'HIGH', bpmBase: 110, chords: [CHORDS.Em, CHORDS.C, CHORDS.Am, CHORDS.B7] },
  { label: "TENSION", tier: 'HIGH', bpmBase: 115, chords: [CHORDS.Em, CHORDS.Fmaj7, CHORDS.Em, CHORDS.Bb] },
  { label: "EPIC", tier: 'HIGH', bpmBase: 120, chords: [CHORDS.C, CHORDS.G, CHORDS.D, CHORDS.A7] },
  { label: "URGENT", tier: 'HIGH', bpmBase: 125, chords: [CHORDS.Am, CHORDS.Em, CHORDS.B7, CHORDS.Em] },
  { label: "CHAOS", tier: 'HIGH', bpmBase: 130, chords: [CHORDS.Em, CHORDS.Bb, CHORDS.Fmaj7, CHORDS.A7] },
  { label: "ASCENT", tier: 'HIGH', bpmBase: 118, chords: [CHORDS.C, CHORDS.D, CHORDS.E5, CHORDS.E5] },
  { label: "DRIVE", tier: 'HIGH', bpmBase: 112, chords: [CHORDS.Em7, CHORDS.G, CHORDS.A7, CHORDS.Cadd9] },
  { label: "THUNDER", tier: 'HIGH', bpmBase: 105, chords: [CHORDS.Em, CHORDS.Bm, CHORDS.C, CHORDS.G] },
  { label: "CLIMAX", tier: 'HIGH', bpmBase: 122, chords: [CHORDS.Fmaj7, CHORDS.G, CHORDS.Am, CHORDS.G] },
  { label: "RELEASE", tier: 'HIGH', bpmBase: 100, chords: [CHORDS.Cmaj7, CHORDS.Dadd11, CHORDS.Em9, CHORDS.Gmaj7] }
];

type SectionType = 'INTRO' | 'VERSE' | 'CHORUS' | 'BRIDGE' | 'ATMOSPHERE';

export interface EngineState {
  section: string;
  chord: string;
  bpm: number;
  energy: string; 
}

export class AudioEngine {
  // Instruments
  private piano: Tone.Sampler | null = null;
  private strings: Tone.Sampler | null = null;
  private guitar: Tone.PolySynth | null = null;
  private rainSynth: Tone.PolySynth | null = null; 
  
  // Drum Synths
  private kick: Tone.MembraneSynth | null = null;
  private snare: Tone.NoiseSynth | null = null; 
  private hihat: Tone.MetalSynth | null = null;

  // Effects & Mixing
  private reverb: Tone.Reverb | null = null;
  private delay: Tone.PingPongDelay | null = null;
  private masterVol: Tone.Volume | null = null;
  private comp: Tone.Compressor | null = null;
  private distortion: Tone.Distortion | null = null; 
  private filter: Tone.Filter | null = null;
  private waveform: Tone.Waveform | null = null; // Analysis
  
  // Expression Control
  private expressionGain: Tone.Gain | null = null;
  private currentMotion = 0;
  private lastMotionUpdate = 0;
  private lastTargetGain = -1;
  private lastTargetFreq = -1;

  // Transition Logic
  private needsTransition = false;
  private lastTransitionTime = 0;
  private transitionCooldown = 4; // seconds

  // State
  private isInitialized = false;
  private isLoading = false;
  private currentVolume = 0; // dB
  private startTimestamp = 0; // For breathing effect

  // Generative State
  private chordLoop: Tone.Loop | null = null;
  private currentSection: SectionType = 'ATMOSPHERE';
  private activeProgression: Progression = PROGRESSIONS[0]; // Active progression obj
  private currentChordNotes: string[] = []; 
  private sectionBarIndex = 0;
  private sectionLength = 8; 

  // Trigger Limiting
  private lastTriggerTime = -1;
  private triggerCount = 0;

  // Subscription
  private listeners: ((state: EngineState) => void)[] = [];

  constructor() {}

  public subscribe(callback: (state: EngineState) => void) {
      this.listeners.push(callback);
      return () => {
          this.listeners = this.listeners.filter(l => l !== callback);
      };
  }

  private broadcastState() {
      if (this.listeners.length === 0) return;

      const chordIdx = this.sectionBarIndex % 4;
      const currentChordName = this.activeProgression.chords[chordIdx]?.name || "...";
      
      this.listeners.forEach(cb => cb({
          section: this.activeProgression.label, // Use specific mood label
          chord: currentChordName,
          bpm: Math.round(Tone.Transport.bpm.value),
          energy: this.activeProgression.tier
      }));
  }

  public async init(): Promise<void> {
    if (this.isInitialized || this.isLoading) return;
    this.isLoading = true;
    this.startTimestamp = Date.now();

    await Tone.start();

    // 1. Master Chain
    this.masterVol = new Tone.Volume(this.currentVolume).toDestination();
    this.waveform = new Tone.Waveform(256); // Waveform Analyzer
    this.masterVol.connect(this.waveform);

    this.expressionGain = new Tone.Gain(0.5).connect(this.masterVol);
    this.filter = new Tone.Filter(600, "lowpass").connect(this.expressionGain);
    this.comp = new Tone.Compressor(-20, 3).connect(this.filter);

    this.reverb = new Tone.Reverb({ decay: 2.5, preDelay: 0.1, wet: 0.25 }).connect(this.comp);
    this.delay = new Tone.PingPongDelay({ delayTime: "8n.", feedback: 0.2, wet: 0.1 }).connect(this.reverb);
    this.distortion = new Tone.Distortion(0.2).connect(this.comp); 

    // 2. Load Sampled Piano
    this.piano = new Tone.Sampler({
      urls: {
        "A3": "A3.mp3",
        "C4": "C4.mp3", 
        "D#4": "Ds4.mp3",
        "F#4": "Fs4.mp3", 
        "A4": "A4.mp3",
      },
      release: 1,
      baseUrl: "https://tonejs.github.io/audio/salamander/",
    }).connect(this.delay);

    // 3. Load Strings
    this.strings = new Tone.Sampler({
      urls: {
        "A1": "A1.mp3", 
        "A2": "A2.mp3"
      },
      baseUrl: "https://tonejs.github.io/audio/casio/",
      attack: 0.6,
      release: 2.5
    }).connect(this.reverb);

    // 4. Guitar Synth
    this.guitar = new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 2.5,
        detune: 0,
        oscillator: { type: "sawtooth" }, 
        envelope: { attack: 0.02, decay: 0.3, sustain: 0.2, release: 1.5 }
    }).connect(this.distortion);
    this.guitar.volume.value = -4;

    // 5. Rain Synth 
    this.rainSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "sine" }, 
        envelope: { attack: 0.02, decay: 0.15, sustain: 0.1, release: 1.5 }
    }).connect(this.reverb);
    this.rainSynth.volume.value = -8; 

    // 6. Drums
    this.kick = new Tone.MembraneSynth({
        pitchDecay: 0.05,
        octaves: 6,
        oscillator: { type: "sine" },
        envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 1.4 }
    }).connect(this.comp);
    this.kick.volume.value = 0;

    this.snare = new Tone.NoiseSynth({
        noise: { type: "pink" },
        envelope: { attack: 0.005, decay: 0.2, sustain: 0 }
    }).connect(this.reverb);
    this.snare.volume.value = -2;

    this.hihat = new Tone.MetalSynth({
        frequency: 200,
        envelope: { attack: 0.001, decay: 0.05, release: 0.01 },
        harmonicity: 5.1,
        modulationIndex: 32,
        resonance: 4000,
        octaves: 1.5
    }).connect(this.reverb);
    this.hihat.volume.value = -10;

    await Tone.loaded();

    this.generateNextSection();

    Tone.Transport.bpm.value = 85;
    // Set global groove
    Tone.Transport.swing = 0.2; 
    Tone.Transport.swingSubdivision = "16n";
    
    this.chordLoop = new Tone.Loop((time) => {
        // --- BPM Breathing (Continuous Subtle Tempo Drift) ---
        // Uses sine wave to create a "living" tempo that breathes in and out
        const elapsedTime = (Date.now() - this.startTimestamp) / 1000;
        const breath = Math.sin(elapsedTime * 0.5) * 2; // +/- 2 BPM oscillation
        // Apply breath to current Transport value gently
        // Note: We use rampTo in setMotion, so this micro-adjustment acts as jitter
        // If we are currently ramping from setMotion, this might fight it, but the effect is subtle.
        
        if (this.needsTransition) {
             this.generateNextSection();
             this.sectionBarIndex = 0;
             this.needsTransition = false;
        }
        else if (this.sectionBarIndex >= this.sectionLength) {
            this.generateNextSection();
            this.sectionBarIndex = 0;
        }

        // Broadcast state at start of every bar
        this.broadcastState();

        const section = this.currentSection; 
        const chordIdx = this.sectionBarIndex % 4; 
        const chord = this.activeProgression.chords[chordIdx];
        this.currentChordNotes = chord.notes;

        // --- RHYTHM & ACCOMPANIMENT ---
        // Humanize: Add slight random timing offset to avoid robotic feel
        const humanize = (t: number) => t + (Math.random() * 0.03 - 0.015);

        const beat = Tone.Time("4n").toSeconds();
        const eighth = Tone.Time("8n").toSeconds();
        const sixteenth = Tone.Time("16n").toSeconds();
        const motionFactor = Math.min(1.0, this.currentMotion * 3);

        const bassVel = section === 'ATMOSPHERE' ? 0.4 : 0.7;
        this.strings?.triggerAttackRelease(chord.root, "1m", humanize(time), bassVel);

        if (section === "ATMOSPHERE" || section === "INTRO") {
            const n = chord.notes;
            // Play sparse arpeggios using extended notes if available
            if (Math.random() > 0.3) this.piano?.triggerAttackRelease(n[0], "8n", humanize(time), 0.4);
            if (Math.random() > 0.3) this.piano?.triggerAttackRelease(n[2], "8n", humanize(time + beat), 0.4);
            if (n.length > 3 && Math.random() > 0.3) this.piano?.triggerAttackRelease(n[4], "8n", humanize(time + 2.5*beat), 0.4);
            
            if (this.sectionBarIndex % 2 === 0) {
                 this.kick?.triggerAttackRelease("C1", "8n", humanize(time), 0.5);
            }
            const hhVel = 0.1 + (motionFactor * 0.1);
            if (Math.random() > 0.5) this.hihat?.triggerAttackRelease("32n", humanize(time + 3*beat), hhVel);
        }
        else if (section === "VERSE") {
            this.kick?.triggerAttackRelease("C1", "8n", humanize(time));
            this.kick?.triggerAttackRelease("C1", "8n", humanize(time + eighth)); 
            if(Math.random() > 0.5) this.kick?.triggerAttackRelease("C1", "8n", humanize(time + 2*beat + 3*sixteenth)); 

            this.snare?.triggerAttackRelease("8n", humanize(time + beat));
            this.snare?.triggerAttackRelease("8n", humanize(time + 3*beat));
            
            // Dynamic probability based on motion
            if (Math.random() < 0.2 + (motionFactor * 0.6)) {
               this.snare?.triggerAttackRelease("32n", humanize(time + beat + sixteenth), 0.2);
            }

            for(let i=0; i<8; i++) {
                const isAccent = (i === 2 || i === 6);
                let vel = isAccent ? 0.5 : 0.15;
                vel += motionFactor * 0.2; 
                // Higher motion = more hi-hats
                if (Math.random() > 0.3 - (motionFactor * 0.2)) {
                    this.hihat?.triggerAttackRelease("32n", humanize(time + i*eighth), Math.min(1.0, vel));
                }
            }

            const voicing = [chord.notes[0], chord.notes[2], chord.notes[4] || chord.notes[1]];
            this.piano?.triggerAttackRelease(voicing, "8n", humanize(time), 0.6);
            if (Math.random() > 0.4) this.piano?.triggerAttackRelease(voicing, "8n", humanize(time + 2*beat + eighth), 0.45); 
        }
        else if (section === "BRIDGE") {
            this.kick?.triggerAttackRelease("C1", "8n", humanize(time));
            this.kick?.triggerAttackRelease("C1", "8n", humanize(time + 2*beat));
            this.snare?.triggerAttackRelease("8n", humanize(time + beat), 0.5);
            
            const voicing = [chord.notes[1], chord.notes[3], chord.notes[5] || chord.notes[0]];
            this.piano?.triggerAttackRelease(voicing, "2n", humanize(time), 0.5);
            this.piano?.triggerAttackRelease(voicing, "2n", humanize(time + 2*beat), 0.5);
        }
        else if (section === "CHORUS") {
            this.kick?.triggerAttackRelease("C1", "8n", humanize(time), 1);
            this.kick?.triggerAttackRelease("C1", "8n", humanize(time + 2*beat), 1);
            this.kick?.triggerAttackRelease("C1", "8n", humanize(time + 2*beat + eighth), 0.8);

            this.snare?.triggerAttackRelease("4n", humanize(time + beat), 0.9);
            this.snare?.triggerAttackRelease("4n", humanize(time + 3*beat), 0.9);

            for(let i=0; i<8; i++) {
                 // Chorus always has busy hats, but velocity reacts to motion
                 this.hihat?.triggerAttackRelease("32n", humanize(time + i*eighth), 0.6 + (motionFactor * 0.2));
            }

            const mid = [chord.notes[1], chord.notes[2], chord.notes[3]];
            this.piano?.triggerAttackRelease(mid, "2n", humanize(time), 0.8);
            this.piano?.triggerAttackRelease(mid, "2n", humanize(time + 2*beat), 0.8);
            
            if (this.guitar) {
                 this.guitar.volume.rampTo(-2, 0.1, time); 
                 this.guitar.triggerAttackRelease([chord.notes[0], chord.notes[2]], "1m", humanize(time), 0.7);
            }
        }

        this.sectionBarIndex++;

    }, "1m").start(0);

    Tone.Transport.start();
    this.isInitialized = true;
    this.isLoading = false;
  }

  // --- GENERATIVE METHODS ---

  private generateNextSection() {
    const motion = this.currentMotion;
    
    // --- SMART MOOD SELECTION ALGORITHM ---
    // Instead of random tiers, we calculate a "fitness score" for each progression
    // based on how well its energy profile matches the current video motion.
    
    const candidates = PROGRESSIONS.map(p => {
        // 1. Assign Base Energy Score from Tier
        let energyScore = 0.5;
        if (p.tier === 'LOW') energyScore = 0.2;
        else if (p.tier === 'MID') energyScore = 0.5;
        else if (p.tier === 'HIGH') energyScore = 0.85;
        
        // 2. Fine-tune with BPM (BPM acts as a proxy for sub-tier intensity)
        // Normalize BPM (range approx 50 - 130) to a +/- 0.15 modifier
        const bpmModifier = ((p.bpmBase - 90) / 40) * 0.15; 
        
        const totalEnergy = Math.max(0, Math.min(1, energyScore + bpmModifier));
        
        // 3. Calculate Distance to Current Motion
        const distance = Math.abs(motion - totalEnergy);
        
        return { progression: p, distance };
    });

    // Sort by best match (lowest distance)
    candidates.sort((a, b) => a.distance - b.distance);

    // Select from the top 3 best matches to ensure high relevance but slight variety
    const topPicks = candidates.slice(0, 3);
    let selected = topPicks[Math.floor(Math.random() * topPicks.length)].progression;
    
    // Prevent direct repetition if we have alternatives
    if (selected === this.activeProgression && topPicks.length > 1) {
         selected = topPicks.find(c => c.progression !== this.activeProgression)?.progression || selected;
    }

    this.activeProgression = selected;
    
    // --- DETERMINE SECTION STRUCTURE ---
    // The structure (Verse/Chorus/Atmosphere) should naturally follow the energy tier
    const tier = this.activeProgression.tier;
    const r = Math.random();
    let nextType: SectionType = 'VERSE';

    if (tier === 'LOW') {
        if (r < 0.5) nextType = 'ATMOSPHERE';
        else if (r < 0.8) nextType = 'BRIDGE';
        else nextType = 'VERSE';
    } else if (tier === 'MID') {
        if (r < 0.5) nextType = 'VERSE';
        else if (r < 0.8) nextType = 'CHORUS';
        else nextType = 'BRIDGE';
    } else { // HIGH
        if (r < 0.6) nextType = 'CHORUS';
        else nextType = 'VERSE';
    }

    this.currentSection = nextType;

    // --- DURATION VARIABILITY ---
    if (nextType === 'ATMOSPHERE') {
        this.sectionLength = Math.floor(Math.random() * 2 + 2) * 4; // 8-12 bars
    } else {
        this.sectionLength = Math.floor(Math.random() * 2 + 1) * 4; // 4-8 bars
    }

    this.broadcastState();
  }

  public get isReady() {
      return this.isInitialized && !this.isLoading;
  }

  public setVolume(val: number) {
    const db = val <= 0.01 ? -Infinity : 20 * Math.log10(val);
    if (this.masterVol) {
        this.masterVol.volume.rampTo(db, 0.1);
    }
    this.currentVolume = db;
  }

  public getWaveformData(): Float32Array | null {
      if (!this.waveform) return null;
      return this.waveform.getValue();
  }

  public async play() {
    if (!this.isInitialized) await this.init();
    if (Tone.context.state !== 'running') await Tone.start();
    Tone.Transport.start();
  }

  public pause() {
    Tone.Transport.pause();
  }
  
  public setMotion(activityRatio: number) {
      if (!this.isReady || !this.expressionGain || !this.filter) return;

      const now = Tone.now();
      const delta = activityRatio - this.currentMotion;
      
      // Dynamic Transition Trigger
      if (Math.abs(delta) > 0.2 && (now - this.lastTransitionTime > this.transitionCooldown)) {
           this.needsTransition = true;
           this.lastTransitionTime = now;
           if (delta > 0) {
               this.currentMotion = activityRatio;
           }
      }

      if (now - this.lastMotionUpdate < 0.03) return;
      this.lastMotionUpdate = now;

      // Add a tiny bit of noise to motion to keep it "alive" even if input is static
      const noise = (Math.random() * 0.05) - 0.025;
      this.currentMotion = (this.currentMotion * 0.9 + activityRatio * 0.1) + noise;
      this.currentMotion = Math.max(0, Math.min(1, this.currentMotion)); // Clamp
      
      // --- REFINED BPM & GROOVE LOGIC ---
      const base = this.activeProgression.bpmBase;
      // Non-linear intensity curve (low motion = very calm, high = very intense)
      const intensity = Math.pow(this.currentMotion, 1.2); 
      
      // Dynamic Range: allow roughly -10 to +30 BPM swing based on intensity
      // "Breathing" adds subtle variance on top of this.
      const targetBpm = base + (intensity * 40) - 10;
      
      // Ramp slowly to new tempo for organic feel
      Tone.Transport.bpm.rampTo(targetBpm, 1.5); 

      // Inverse Swing: Low energy = swingy/lazy, High energy = straight/tight/driving
      // Range: 0.0 (straight) to 0.3 (heavy swing)
      const targetSwing = Math.max(0, 0.25 - (intensity * 0.25));
      Tone.Transport.swing = targetSwing;

      const motionEffect = Math.min(1.0, this.currentMotion * 3.0) * 0.2; 
      const targetGain = 0.5 + motionEffect;
      
      const freqBoost = Math.pow(Math.min(1.0, this.currentMotion * 2.5), 0.5); 
      const targetFreq = 400 + (freqBoost * 9600);

      if (Math.abs(targetGain - this.lastTargetGain) > 0.005) {
          this.expressionGain.gain.rampTo(targetGain, 0.2, now);
          this.lastTargetGain = targetGain;
      }

      if (Math.abs(targetFreq - this.lastTargetFreq) > 50) {
          this.filter.frequency.rampTo(targetFreq, 0.2, now);
          this.lastTargetFreq = targetFreq;
      }

      // Broadcast mostly for BPM changes during steady states
      if (Math.random() > 0.9) this.broadcastState();
  }

  public triggerRainDrop(x: number, y: number) {
      if (!this.isReady || !this.rainSynth) return;
      if (this.currentChordNotes.length === 0) return;

      // --- DYNAMIC QUANTIZATION ---
      // Adapt the grid based on energy level
      let quantization: any = "16n";
      
      // Low energy: Quantize to 8th notes (slower, sparser)
      if (this.activeProgression.tier === 'LOW' && this.currentMotion < 0.3) {
          quantization = "8n";
      }
      // High energy: Quantize to 32nd notes (rapid fire, intense)
      else if (this.activeProgression.tier === 'HIGH' && this.currentMotion > 0.6) {
          quantization = "32n";
      }

      const triggerTime = Tone.Transport.nextSubdivision(quantization);
      
      // Fix: Prevent stacking too many notes on the exact same subdivision
      if (triggerTime === this.lastTriggerTime) {
          this.triggerCount++;
          if (this.triggerCount > 2) return; // Drop it if too busy (Max 2 per slot)
      } else {
          this.lastTriggerTime = triggerTime;
          this.triggerCount = 1;
      }

      const availableNotes = this.currentChordNotes;
      const noteCount = availableNotes.length;
      const normalizedY = 1 - y; 
      const noteIndex = Math.floor(normalizedY * noteCount);
      const safeIndex = Math.max(0, Math.min(noteIndex, noteCount - 1));
      
      let note = availableNotes[safeIndex];
      // Probability to shift octave for more sparkle
      if (normalizedY > 0.7 && Math.random() > 0.5) {
          const octave = parseInt(note.slice(-1)) + 1;
          note = note.slice(0, -1) + octave;
      }

      const velocity = 0.3 + Math.random() * 0.4;
      this.rainSynth.triggerAttackRelease(note, quantization, triggerTime, velocity);
  }
}

export const audioEngine = new AudioEngine();
