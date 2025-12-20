import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import PrometheusScene from "@/components/3d/PrometheusScene";

interface ChapterProps {
  title: string;
  subtitle: string;
  description: string;
  index: number;
  isActive: boolean;
}

function Chapter({ title, subtitle, description, index, isActive }: ChapterProps) {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: isActive ? 1 : 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="text-center px-4 max-w-4xl">
        <motion.p
          className="text-primary font-mono tracking-[0.3em] uppercase text-sm mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Chapter {String(index + 1).padStart(2, "0")}
        </motion.p>
        <motion.h2
          className="text-5xl md:text-8xl font-display font-bold text-white mb-4 tracking-tighter leading-none"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 40 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          {title}
        </motion.h2>
        <motion.p
          className="text-xl md:text-3xl text-primary font-display mb-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 30 }}
          transition={{ delay: 0.4, duration: 0.7 }}
        >
          {subtitle}
        </motion.p>
        <motion.p
          className="text-white/60 text-lg max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          {description}
        </motion.p>
      </div>
    </motion.div>
  );
}

function InteractivePrompt({ show, text }: { show: boolean; text: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
            <div className="w-8 h-8 rounded border-2 border-primary flex items-center justify-center animate-pulse">
              <span className="text-primary text-xs font-bold">⎵</span>
            </div>
            <span className="text-white/80 font-mono text-sm tracking-wide">{text}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ScrollIndicator({ progress }: { progress: number }) {
  return (
    <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-2">
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full"
          animate={{
            backgroundColor: progress > i * 0.25 ? "#7c3aed" : "rgba(255,255,255,0.3)",
            scale: progress > i * 0.25 && progress < (i + 1) * 0.25 ? 1.5 : 1,
          }}
          transition={{ duration: 0.3 }}
        />
      ))}
    </div>
  );
}

const chapters = [
  {
    title: "THE EXPERIENCE",
    subtitle: "Where Luxury Meets Legend",
    description: "Step into a world where every journey becomes an unforgettable story. Our curated fleet of exotic automobiles awaits your command.",
  },
  {
    title: "PURE POWER",
    subtitle: "Engineering Excellence",
    description: "From the thunderous roar of a V12 to the silent surge of electric torque, feel the culmination of decades of automotive innovation.",
  },
  {
    title: "YOUR JOURNEY",
    subtitle: "Beyond Transportation",
    description: "This isn't just about getting somewhere. It's about how you arrive. It's about the memories etched into every mile.",
  },
  {
    title: "THE DREAM",
    subtitle: "Make It Reality",
    description: "What was once reserved for the few is now within your reach. Your dream car. Your perfect moment. Your story to write.",
  },
];

export default function ScrollStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentChapter, setCurrentChapter] = useState(0);
  const [showPrompt, setShowPrompt] = useState(false);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      const chapter = Math.min(Math.floor(latest * 4), 3);
      setCurrentChapter(chapter);
      
      setShowPrompt(latest > 0.4 && latest < 0.6);
    });

    return () => unsubscribe();
  }, [scrollYProgress]);

  return (
    <div ref={containerRef} className="h-[400vh] relative bg-black">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="absolute inset-0 z-0">
          <PrometheusScene scrollProgress={smoothProgress} />
        </div>

        <div className="absolute inset-0 z-10">
          {chapters.map((chapter, i) => (
            <Chapter
              key={i}
              {...chapter}
              index={i}
              isActive={currentChapter === i}
            />
          ))}
        </div>

        <ScrollIndicator progress={smoothProgress.get()} />
        <InteractivePrompt show={showPrompt} text="HOLD SPACE TO ACCELERATE" />

        <motion.div 
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20"
          animate={{ opacity: scrollYProgress.get() < 0.1 ? 1 : 0 }}
        >
          <div className="flex flex-col items-center gap-2 text-white/50">
            <span className="text-sm font-mono tracking-widest">SCROLL TO EXPLORE</span>
            <motion.div
              className="w-6 h-10 rounded-full border-2 border-white/30 flex justify-center pt-2"
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div className="w-1 h-2 bg-white/50 rounded-full" />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
