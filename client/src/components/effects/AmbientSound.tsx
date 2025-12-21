import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface AmbientSoundProps {
  enabled?: boolean;
}

class LuxuryAmbientGenerator {
  private ctx: AudioContext;
  private masterGain: GainNode;
  private compressor: DynamicsCompressorNode;
  private nodes: AudioNode[] = [];
  private oscillators: OscillatorNode[] = [];
  private isPlaying = false;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-24, ctx.currentTime);
    this.compressor.knee.setValueAtTime(30, ctx.currentTime);
    this.compressor.ratio.setValueAtTime(12, ctx.currentTime);
    
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0, ctx.currentTime);
    
    this.compressor.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);
  }

  private createDeepDrone() {
    const now = this.ctx.currentTime;
    
    const frequencies = [32, 48, 64, 96];
    
    frequencies.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.05 + i * 0.02, now);
      lfoGain.gain.setValueAtTime(freq * 0.02, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      this.oscillators.push(lfo);
      this.nodes.push(lfoGain);
      
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(200, now);
      filter.Q.setValueAtTime(0.7, now);
      
      gain.gain.setValueAtTime(0.15 / (i + 1), now);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.compressor);
      
      osc.start(now);
      this.oscillators.push(osc);
      this.nodes.push(gain, filter);
    });
  }

  private createAtmosphericPad() {
    const now = this.ctx.currentTime;
    
    const padFreqs = [65.41, 82.41, 98.00];
    
    padFreqs.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      
      const vibrato = this.ctx.createOscillator();
      const vibratoGain = this.ctx.createGain();
      vibrato.type = "sine";
      vibrato.frequency.setValueAtTime(0.1, now);
      vibratoGain.gain.setValueAtTime(freq * 0.005, now);
      vibrato.connect(vibratoGain);
      vibratoGain.connect(osc.frequency);
      vibrato.start(now);
      this.oscillators.push(vibrato);
      this.nodes.push(vibratoGain);
      
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(150 + i * 50, now);
      filter.Q.setValueAtTime(1, now);
      
      gain.gain.setValueAtTime(0.04, now);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.compressor);
      
      osc.start(now);
      this.oscillators.push(osc);
      this.nodes.push(gain, filter);
    });
  }

  private createSubtleMechanical() {
    const now = this.ctx.currentTime;
    
    const noise = this.ctx.createBufferSource();
    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }
    
    noise.buffer = noiseBuffer;
    noise.loop = true;
    
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(80, now);
    noiseFilter.Q.setValueAtTime(5, now);
    
    const noiseLfo = this.ctx.createOscillator();
    const noiseLfoGain = this.ctx.createGain();
    noiseLfo.type = "sine";
    noiseLfo.frequency.setValueAtTime(0.15, now);
    noiseLfoGain.gain.setValueAtTime(30, now);
    noiseLfo.connect(noiseLfoGain);
    noiseLfoGain.connect(noiseFilter.frequency);
    noiseLfo.start(now);
    
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.008, now);
    
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.compressor);
    
    noise.start(now);
    
    this.oscillators.push(noiseLfo);
    this.nodes.push(noise, noiseFilter, noiseGain, noiseLfoGain);
  }

  private createSubBass() {
    const now = this.ctx.currentTime;
    
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    const subFilter = this.ctx.createBiquadFilter();
    
    sub.type = "sine";
    sub.frequency.setValueAtTime(28, now);
    
    const subLfo = this.ctx.createOscillator();
    const subLfoGain = this.ctx.createGain();
    subLfo.type = "sine";
    subLfo.frequency.setValueAtTime(0.03, now);
    subLfoGain.gain.setValueAtTime(0.05, now);
    subLfo.connect(subLfoGain);
    subLfoGain.connect(subGain.gain);
    subLfo.start(now);
    
    subFilter.type = "lowpass";
    subFilter.frequency.setValueAtTime(60, now);
    
    subGain.gain.setValueAtTime(0.2, now);
    
    sub.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(this.compressor);
    
    sub.start(now);
    
    this.oscillators.push(sub, subLfo);
    this.nodes.push(subGain, subFilter, subLfoGain);
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    this.createDeepDrone();
    this.createAtmosphericPad();
    this.createSubtleMechanical();
    this.createSubBass();

    this.masterGain.gain.linearRampToValueAtTime(0.7, this.ctx.currentTime + 4);
  }

  stop() {
    this.isPlaying = false;
    const now = this.ctx.currentTime;
    
    this.masterGain.gain.linearRampToValueAtTime(0, now + 2);
    
    setTimeout(() => {
      this.oscillators.forEach(osc => {
        try { osc.stop(); } catch (e) {}
      });
    }, 2500);
  }

  dispose() {
    this.stop();
    setTimeout(() => {
      this.nodes.forEach(node => {
        try { node.disconnect(); } catch (e) {}
      });
      this.oscillators.forEach(osc => {
        try { osc.disconnect(); } catch (e) {}
      });
      this.nodes = [];
      this.oscillators = [];
    }, 3000);
  }
}

export default function AmbientSound({ enabled = true }: AmbientSoundProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const musicRef = useRef<LuxuryAmbientGenerator | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const initAudio = useCallback(() => {
    if (audioContextRef.current) return;
    
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    musicRef.current = new LuxuryAmbientGenerator(audioContextRef.current);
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
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </motion.svg>
            <motion.div
              className="absolute -top-1 -right-1 w-2 h-2 bg-purple-500 rounded-full"
              animate={{
                scale: [1, 1.3, 1],
                opacity: [1, 0.7, 1],
              }}
              transition={{
                duration: 2,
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
        {isMuted ? "Play Ambient" : "Playing"}
      </motion.span>
    </motion.button>
  );
}
