import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface AmbientSoundProps {
  enabled?: boolean;
}

const audioContext = typeof window !== "undefined" ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

function createAmbientMusic(ctx: AudioContext): { oscillators: OscillatorNode[], gainNode: GainNode } {
  const oscillators: OscillatorNode[] = [];
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, ctx.currentTime);
  
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(800, ctx.currentTime);
  filter.Q.setValueAtTime(1, ctx.currentTime);
  
  const chords = [
    { freq: 110, type: "sine" as OscillatorType },
    { freq: 165, type: "sine" as OscillatorType },
    { freq: 220, type: "triangle" as OscillatorType },
    { freq: 277.5, type: "sine" as OscillatorType },
  ];
  
  chords.forEach(({ freq, type }) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.15, ctx.currentTime);
    
    osc.connect(oscGain);
    oscGain.connect(filter);
    osc.start();
    oscillators.push(osc);
  });
  
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(0.1, ctx.currentTime);
  
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(50, ctx.currentTime);
  
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();
  oscillators.push(lfo);
  
  filter.connect(masterGain);
  masterGain.connect(ctx.destination);
  
  return { oscillators, gainNode: masterGain };
}

export default function AmbientSound({ enabled = true }: AmbientSoundProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);
  const isInitializedRef = useRef(false);

  const initAudio = useCallback(() => {
    if (!audioContext || isInitializedRef.current) return;
    
    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
    
    const { oscillators, gainNode } = createAmbientMusic(audioContext);
    oscillatorsRef.current = oscillators;
    gainNodeRef.current = gainNode;
    isInitializedRef.current = true;
  }, []);

  const startMusic = useCallback(() => {
    if (!audioContext) return;
    
    if (!isInitializedRef.current) {
      initAudio();
    }
    
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.linearRampToValueAtTime(0.08, audioContext.currentTime + 2);
    }
    setIsPlaying(true);
  }, [initAudio]);

  const stopMusic = useCallback(() => {
    if (!audioContext || !gainNodeRef.current) return;
    
    gainNodeRef.current.gain.linearRampToValueAtTime(0, audioContext.currentTime + 1);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      oscillatorsRef.current.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch (e) {}
      });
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
