import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import videoSrc from "@assets/generated_videos/cinematic_car_reveal_with_silk_cloth_in_dark_garage.mp4";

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
  const smoothProgress = useSpring(scrollYProgress, {
    damping: 20,
    stiffness: 100,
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
  const textY = useTransform(smoothProgress, [0, 0.4], [100, 0]);
  const textOpacity = useTransform(smoothProgress, [0, 0.2], [0, 1]);
  
  // Drag indicator fade out
  const indicatorOpacity = useTransform(smoothProgress, [0, 0.2], [1, 0]);

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-black">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        
        {/* Video Background */}
        <video
          ref={videoRef}
          src={videoSrc}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={handleLoadedMetadata}
        />
        
        {/* Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/50" />

        {/* Content Overlay */}
        <div className="absolute inset-0 z-10 flex flex-col justify-center px-8 md:px-24">
          <div className="max-w-4xl">
             <motion.div 
               style={{ opacity: textOpacity, y: textY }}
               className="flex flex-col"
             >
               <h2 className="text-white/60 font-display text-4xl md:text-6xl uppercase tracking-widest font-light mb-2">
                 Rediscover
               </h2>
               <h2 className="text-white font-display text-6xl md:text-9xl uppercase font-bold tracking-tighter italic">
                 The Classics
               </h2>
             </motion.div>
             
             <motion.p 
               style={{ opacity: textOpacity }}
               className="mt-8 text-white/40 max-w-md text-lg font-light leading-relaxed"
             >
               A look that has spanned generations and continues to evolve — a timeless masterpiece reborn for the modern era.
             </motion.p>
          </div>

          {/* Scroll Indicator */}
          <motion.div 
            style={{ opacity: indicatorOpacity }}
            className="absolute bottom-12 right-12 md:right-24 flex items-center gap-4"
          >
            <span className="text-white/60 text-sm font-mono tracking-widest uppercase">Scroll to Reveal</span>
            <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center animate-pulse">
               <div className="w-1 h-1 bg-white rounded-full" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
