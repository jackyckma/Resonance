import * as Tone from 'tone';

import { logger } from './lib/logger';

class InstrumentEngine {
  private pianoSampler: Tone.Sampler;
  private guitarSampler: Tone.Sampler;
  private fallbackSynth: Tone.PolySynth;
  private drumSynth: Tone.PolySynth<Tone.FMSynth>;
  private drumReverb: Tone.Reverb;
  private drumChorus: Tone.Chorus;
  private currentInstrument: 'piano' | 'guitar' = 'piano';
  private masterLimiter: Tone.Limiter;

  constructor() {
    logger.log("Initializing InstrumentEngine with professional sound maps...", 'info');
    
    this.masterLimiter = new Tone.Limiter(-1).toDestination();

    // High fidelity Piano Sampler (Salamander Grand)
    this.pianoSampler = new Tone.Sampler({
        urls: {
            A0: "A0.mp3", C1: "C1.mp3", "D#1": "Ds1.mp3", "F#1": "Fs1.mp3",
            A1: "A1.mp3", C2: "C2.mp3", "D#2": "Ds2.mp3", "F#2": "Fs2.mp3",
            A2: "A2.mp3", C3: "C3.mp3", "D#3": "Ds3.mp3", "F#3": "Fs3.mp3",
            A3: "A3.mp3", C4: "C4.mp3", "D#4": "Ds4.mp3", "F#4": "Fs4.mp3",
            A4: "A4.mp3", C5: "C5.mp3", "D#5": "Ds5.mp3", "F#5": "Fs5.mp3",
            A5: "A5.mp3", C6: "C6.mp3", "D#6": "Ds6.mp3", "F#6": "Fs6.mp3",
            A6: "A6.mp3", C7: "C7.mp3", "D#7": "Ds7.mp3", "F#7": "Fs7.mp3",
            A7: "A7.mp3", C8: "C8.mp3"
        },
        release: 1,
        baseUrl: "https://tonejs.github.io/audio/salamander/",
        onload: () => logger.log("Piano samples loaded.", "success")
    }).connect(this.masterLimiter);

    // High fidelity Acoustic Guitar Sampler (Industry standard sample set)
    this.guitarSampler = new Tone.Sampler({
        urls: {
            "F#2": "Fs2.mp3", "F#3": "Fs3.mp3", "F#4": "Fs4.mp3",
            "G2": "G2.mp3", "G3": "G3.mp3", "G4": "G4.mp3",
            "G#2": "Gs2.mp3", "G#3": "Gs3.mp3", "G#4": "Gs4.mp3",
            "A2": "A2.mp3", "A3": "A3.mp3", "A4": "A4.mp3",
            "A#2": "As2.mp3", "A#3": "As3.mp3", "A#4": "As4.mp3",
            "B2": "B2.mp3", "B3": "B3.mp3", "B4": "B4.mp3",
            "C3": "C3.mp3", "C4": "C4.mp3", "C5": "C5.mp3",
            "C#3": "Cs3.mp3", "C#4": "Cs4.mp3", "C#5": "Cs5.mp3",
            "D2": "D2.mp3", "D3": "D3.mp3", "D4": "D4.mp3",
            "D#2": "Ds2.mp3", "D#3": "Ds3.mp3", "D#4": "Ds4.mp3",
            "E2": "E2.mp3", "E3": "E3.mp3", "E4": "E4.mp3",
            "F2": "F2.mp3", "F3": "F3.mp3", "F4": "F4.mp3"
        },
        release: 1,
        baseUrl: "https://nbrosowsky.github.io/tonejs-instruments/samples/guitar-acoustic/",
        onload: () => logger.log("Professional Acoustic Guitar samples loaded.", "success"),
        onerror: (err) => logger.log(`Guitar engine error: ${err}`, 'error')
    }).connect(this.masterLimiter);

    // Reliable fallback synth to prevent "buffer not loaded" crashes
    this.fallbackSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.05, decay: 0.1, sustain: 0.1, release: 0.2 }
    }).connect(this.masterLimiter);

    // Drum Audio Soul: FMSynth + Reverb + Chorus
    this.drumReverb = new Tone.Reverb({ decay: 4, wet: 0.4 }).connect(this.masterLimiter);
    this.drumChorus = new Tone.Chorus(4, 2.5, 0.5).connect(this.drumReverb).start();
    
    this.drumSynth = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 3.01, // Complex metallic overtones
        modulationIndex: 12,
        oscillator: { type: 'sine' },
        envelope: {
            attack: 0.005, // Sharp but musical strike
            decay: 0.4,
            sustain: 0.1,
            release: 3.0   // Long resonant tail
        },
        modulation: { type: 'sine' },
        modulationEnvelope: {
            attack: 0.02,
            decay: 0.2,
            sustain: 0,
            release: 0.2
        }
    }).connect(this.drumChorus);
    
    logger.log("High-fidelity instruments connected to master output.", 'success');
  }

  async resume() {
    logger.log(`Resuming AudioContext...`, 'info');
    try {
      if (Tone.getContext().state !== 'running') {
          await Tone.getContext().resume();
          await Tone.start();
      }
    } catch (err: any) {
      logger.log(`Failed to resume AudioContext: ${err.message}`, 'error');
    }
  }

  setInstrument(type: 'piano' | 'guitar') {
    this.currentInstrument = type;
    logger.log(`Current instrument: ${type}`, 'info');
  }

  async testSound() {
    await this.resume();
    this.playNote("C4", 0.5);
  }

  playNote(pitch: string | number, duration: number = 0.5, time?: any) {
    if (!pitch) return;
    
    let note: string;
    if (typeof pitch === 'number') {
        note = Tone.Frequency(pitch, "midi").toNote();
    } else {
        note = pitch;
    }
    
    const dur = Math.max(0.1, duration);
    const t = time || Tone.now();
    
    try {
      if (this.currentInstrument === 'piano' && this.pianoSampler.loaded) {
        this.pianoSampler.triggerAttackRelease(note, dur, t);
      } else if (this.currentInstrument === 'guitar' && this.guitarSampler.loaded) {
        this.guitarSampler.triggerAttackRelease(note, dur, t);
      } else {
        // Safe fallback if samples aren't loaded or instrument is in transition
        this.fallbackSynth.triggerAttackRelease(note, dur, t);
      }
    } catch (err: any) {
      logger.log(`Note play failed (${note}): ${err.message}`, 'error');
    }
  }

  playDrum(pitch: string) {
    // Only check resume if context state isn't running, otherwise skip to strike
    if (Tone.getContext().state !== 'running') {
        this.resume();
    }
    
    this.drumSynth.triggerAttackRelease(pitch, '2n');
  }
}

export const engine = new InstrumentEngine();
