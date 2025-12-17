import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import videoSrc from "@assets/generated_videos/black_sports_car_drifting_and_turning_with_smoke_in_dark_environment.mp4";

export default function ScrollReveal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoDuration, setVideoDuration] = useState(0);

  // Track scroll progress through the container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Smooth out the scroll progress for less jittery playback
  // Adjusted for smoother feel
  const smoothProgress = useSpring(scrollYProgress, {
    damping: 50,
    stiffness: 300,
    mass: 0.5
  });

  // Sync video time with scroll
  useEffect(() => {
    const unsubscribe = smoothProgress.onChange((latest) => {
      if (videoRef.current && videoDuration > 0) {
        // Clamp value between 0 and duration
        const time = Math.min(Math.max(latest * videoDuration, 0), videoDuration);
        
        // Use fastSeek if available for smoother scrubbing, else currentTime
        if ('fastSeek' in videoRef.current) {
           // @ts-ignore - fastSeek exists on modern browsers
           videoRef.current.fastSeek(time);
        } else {
           // @ts-ignore
           videoRef.current.currentTime = time;
        }
      }
    });
    return () => unsubscribe();
  }, [videoDuration, smoothProgress]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setVideoDuration(videoRef.current.duration);
    }
  };

  // Text animations
  const textY = useTransform(smoothProgress, [0.1, 0.4], [100, 0]);
  const textOpacity = useTransform(smoothProgress, [0.1, 0.3], [0, 1]);
  
  // Drag indicator fade out
  const indicatorOpacity = useTransform(smoothProgress, [0, 0.1], [1, 0]);

  // Tech overlay lines
  const lineProgress = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  return (
    <section ref={containerRef} className="relative h-[600vh] bg-black">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        
        {/* Video Background */}
        <video
          ref={videoRef}
          src={videoSrc}
          className="absolute inset-0 w-full h-full object-cover opacity-60"
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={handleLoadedMetadata}
        />
        
        {/* Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black" />
        
        {/* Tech Grid Overlay - Lusion Style */}
        <div className="absolute inset-0 z-10 pointer-events-none opacity-20">
            <div className="absolute top-12 left-12 w-32 h-[1px] bg-white" />
            <div className="absolute top-12 left-12 h-32 w-[1px] bg-white" />
            
            <div className="absolute bottom-12 right-12 w-32 h-[1px] bg-white" />
            <div className="absolute bottom-12 right-12 h-32 w-[1px] bg-white" />
            
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/10" />
            <div className="absolute left-1/2 top-0 h-full w-[1px] bg-white/10" />
        </div>

        {/* Content Overlay */}
        <div className="absolute inset-0 z-20 flex flex-col justify-center items-center text-center px-4">
          <div className="max-w-5xl relative">
             <motion.div 
               style={{ opacity: textOpacity, y: textY }}
               className="flex flex-col items-center"
             >
               <h2 className="text-white/80 font-display text-lg md:text-xl uppercase tracking-[0.5em] font-light mb-6">
                 Precision
               </h2>
               <h2 className="text-white font-display text-7xl md:text-9xl uppercase font-bold tracking-tighter italic mix-blend-overlay">
                 Unleashed
               </h2>
             </motion.div>
             
             <motion.p 
               style={{ opacity: textOpacity }}
               className="mt-12 text-white/60 max-w-lg mx-auto text-lg font-light leading-relaxed tracking-wide"
             >
               Experience the thrill of absolute control. Every turn, every drift, every moment engineered for pure adrenaline.
             </motion.p>
          </div>

          {/* Progress Line */}
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 w-64 h-[1px] bg-white/20 overflow-hidden">
             <motion.div 
               style={{ width: lineProgress }} 
               className="h-full bg-white"
             />
          </div>

          {/* Scroll Indicator */}
          <motion.div 
            style={{ opacity: indicatorOpacity }}
            className="absolute bottom-12 flex flex-col items-center gap-4"
          >
            <span className="text-white/60 text-xs font-mono tracking-widest uppercase">Scroll to Reveal</span>
            <div className="w-[1px] h-12 bg-white/20 relative overflow-hidden">
               <motion.div 
                 animate={{ y: ["-100%", "100%"] }}
                 transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                 className="absolute inset-0 bg-white"
               />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
