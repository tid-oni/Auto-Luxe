import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface AmbientSoundProps {
  enabled?: boolean;
}

const audioContext = typeof window !== "undefined" ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

function createEngineSound(ctx: AudioContext): OscillatorNode[] {
  const oscillators: OscillatorNode[] = [];
  
  const fundamental = ctx.createOscillator();
  fundamental.type = "sawtooth";
  fundamental.frequency.setValueAtTime(80, ctx.currentTime);
  
  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0, ctx.currentTime);
  
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(400, ctx.currentTime);
  filter.Q.setValueAtTime(2, ctx.currentTime);
  
  fundamental.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);
  
  fundamental.start();
  oscillators.push(fundamental);
  
  (fundamental as any).gainNode = gainNode;
  (fundamental as any).filter = filter;
  
  return oscillators;
}

export default function AmbientSound({ enabled = true }: AmbientSoundProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const isInitializedRef = useRef(false);

  const initAudio = useCallback(() => {
    if (!audioContext || isInitializedRef.current) return;
    
    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
    
    oscillatorsRef.current = createEngineSound(audioContext);
    isInitializedRef.current = true;
  }, []);

  useEffect(() => {
    if (!enabled || !audioContext) return;

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || !("closest" in target)) return;
      
      const carElement = target.closest("[data-car-hover]");
      if (!carElement || isMuted) return;
      
      setIsHovering(true);
      
      if (!isInitializedRef.current) {
        initAudio();
      }
      
      oscillatorsRef.current.forEach((osc) => {
        const gainNode = (osc as any).gainNode as GainNode;
        if (gainNode) {
          gainNode.gain.linearRampToValueAtTime(0.03, audioContext.currentTime + 0.3);
        }
      });
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const relatedTarget = e.relatedTarget as Element | null;
      
      if (!target || !("closest" in target)) return;
      
      const carElement = target.closest("[data-car-hover]");
      if (!carElement) return;
      
      if (relatedTarget && "closest" in relatedTarget && relatedTarget.closest("[data-car-hover]")) return;
      
      setIsHovering(false);
      
      oscillatorsRef.current.forEach((osc) => {
        const gainNode = (osc as any).gainNode as GainNode;
        if (gainNode) {
          gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5);
        }
      });
    };

    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseout", handleMouseOut);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
    };
  }, [enabled, isMuted, initAudio]);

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
    if (isMuted && !isInitializedRef.current) {
      initAudio();
    }
    setIsMuted(!isMuted);
  };

  if (!enabled) return null;

  return (
    <motion.button
      onClick={toggleMute}
      className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center hover:bg-white/20 transition-colors cursor-hover"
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
            <motion.path
              d="M15.54 8.46a5 5 0 0 1 0 7.07"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <motion.path
              d="M19.07 4.93a10 10 0 0 1 0 14.14"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </motion.svg>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isHovering && !isMuted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-white/10 rounded text-xs text-white/80 whitespace-nowrap"
          >
            Engine Sound
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
