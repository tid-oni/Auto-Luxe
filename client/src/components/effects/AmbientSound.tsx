import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface AmbientSoundProps {
  enabled?: boolean;
}

class AmbientMusicGenerator {
  private ctx: AudioContext;
  private masterGain: GainNode;
  private nodes: AudioNode[] = [];
  private intervals: number[] = [];
  private isPlaying = false;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0, ctx.currentTime);
    this.masterGain.connect(ctx.destination);
  }

  private createReverb(): ConvolverNode {
    const convolver = this.ctx.createConvolver();
    const rate = this.ctx.sampleRate;
    const length = rate * 3;
    const impulse = this.ctx.createBuffer(2, length, rate);
    
    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
      }
    }
    
    convolver.buffer = impulse;
    return convolver;
  }

  private playPadChord(notes: number[], duration: number) {
    const now = this.ctx.currentTime;
    
    notes.forEach((note, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(note, now);
      osc.frequency.setValueAtTime(note * 1.002, now + duration * 0.5);
      
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(400 + Math.random() * 200, now);
      filter.Q.setValueAtTime(0.5, now);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.03 / notes.length, now + 2);
      gain.gain.setValueAtTime(0.03 / notes.length, now + duration - 2);
      gain.gain.linearRampToValueAtTime(0, now + duration);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(now);
      osc.stop(now + duration);
      
      this.nodes.push(osc, gain, filter);
    });
  }

  private playArpeggio(baseNote: number) {
    const now = this.ctx.currentTime;
    const pattern = [0, 4, 7, 12, 7, 4];
    const delay = this.ctx.createDelay(1);
    const delayGain = this.ctx.createGain();
    
    delay.delayTime.setValueAtTime(0.3, now);
    delayGain.gain.setValueAtTime(0.3, now);
    
    pattern.forEach((semitone, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      const freq = baseNote * Math.pow(2, semitone / 12);
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      
      const startTime = now + i * 0.4;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.015, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.5);
      
      osc.connect(gain);
      gain.connect(delay);
      delay.connect(delayGain);
      delayGain.connect(this.masterGain);
      gain.connect(this.masterGain);
      
      osc.start(startTime);
      osc.stop(startTime + 2);
      
      this.nodes.push(osc, gain);
    });
    
    this.nodes.push(delay, delayGain);
  }

  private playBellTone(freq: number) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    
    filter.type = "highpass";
    filter.frequency.setValueAtTime(200, now);
    
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 4);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(now);
    osc.stop(now + 4);
    
    this.nodes.push(osc, gain, filter);
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    const chordProgressions = [
      [130.81, 164.81, 196.00, 261.63],
      [146.83, 185.00, 220.00, 293.66],
      [123.47, 155.56, 185.00, 246.94],
      [110.00, 138.59, 164.81, 220.00],
    ];

    let chordIndex = 0;
    
    const playNext = () => {
      if (!this.isPlaying) return;
      
      this.playPadChord(chordProgressions[chordIndex], 8);
      
      setTimeout(() => {
        if (this.isPlaying) {
          this.playArpeggio(chordProgressions[chordIndex][0] * 2);
        }
      }, 2000);
      
      chordIndex = (chordIndex + 1) % chordProgressions.length;
    };

    playNext();
    const chordInterval = window.setInterval(playNext, 8000);
    this.intervals.push(chordInterval);

    const bellInterval = window.setInterval(() => {
      if (!this.isPlaying) return;
      const bellNotes = [523.25, 659.25, 783.99, 1046.50];
      const note = bellNotes[Math.floor(Math.random() * bellNotes.length)];
      this.playBellTone(note);
    }, 3000 + Math.random() * 4000);
    this.intervals.push(bellInterval);

    this.masterGain.gain.linearRampToValueAtTime(0.15, this.ctx.currentTime + 3);
  }

  stop() {
    this.isPlaying = false;
    this.masterGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 2);
    
    this.intervals.forEach(clearInterval);
    this.intervals = [];
  }

  dispose() {
    this.stop();
    this.nodes.forEach(node => {
      try {
        node.disconnect();
      } catch (e) {}
    });
    this.nodes = [];
  }
}

export default function AmbientSound({ enabled = true }: AmbientSoundProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const musicRef = useRef<AmbientMusicGenerator | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const initAudio = useCallback(() => {
    if (audioContextRef.current) return;
    
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    musicRef.current = new AmbientMusicGenerator(audioContextRef.current);
  }, []);

  const startMusic = useCallback(() => {
    if (!audioContextRef.current) {
      initAudio();
    }
    
    if (audioContextRef.current?.state === "suspended") {
      audioContextRef.current.resume();
    }
    
    musicRef.current?.start();
    setIsPlaying(true);
  }, [initAudio]);

  const stopMusic = useCallback(() => {
    musicRef.current?.stop();
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      musicRef.current?.dispose();
    };
  }, []);

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      startMusic();
    } else {
      setIsMuted(true);
      stopMusic();
    }
  };

  if (!enabled) return null;

  return (
    <motion.button
      onClick={toggleMute}
      className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center hover:bg-white/20 transition-colors cursor-hover group"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      data-testid="button-sound-toggle"
    >
      <AnimatePresence mode="wait">
        {isMuted ? (
          <motion.svg
            key="muted"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-white/60"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </motion.svg>
        ) : (
          <motion.div className="relative">
            <motion.svg
              key="unmuted"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-white"
            >
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </motion.svg>
            <motion.div
              className="absolute -top-1 -right-1 w-2 h-2 bg-purple-500 rounded-full"
              animate={{
                scale: [1, 1.3, 1],
                opacity: [1, 0.7, 1],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.span
        className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-white/10 rounded text-xs text-white/80 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity"
      >
        {isMuted ? "Play Music" : "Ambient Music"}
      </motion.span>
    </motion.button>
  );
}
