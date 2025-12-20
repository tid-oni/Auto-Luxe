import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import LiquidMetal from "@/components/3d/LiquidMetal";
import RevealText from "@/components/RevealText";

export default function Performance() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-100, 100]);

  return (
    <section ref={containerRef} className="relative min-h-[80vh] bg-black flex items-center justify-center overflow-hidden py-24">
      {/* Background with subtle gradient instead of heavy WebGL */}
      <motion.div style={{ y }} className="absolute inset-0 z-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-black to-black" />

      {/* Gradient masks for smooth transitions */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black to-transparent z-0 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent z-0 pointer-events-none" />

      <div className="relative z-10 container mx-auto px-4">
        {/* The Liquid Text Effect */}
        <div className="relative flex flex-col items-center justify-center">
          
          {/* Layer 1: The Liquid Background for the text (Only visible where text allows) */}
          <div className="relative w-full max-w-6xl mx-auto h-[40vh] md:h-[60vh] flex items-center justify-center">
            
            <div className="absolute inset-0 z-0">
               <LiquidMetal />
            </div>

            {/* Layer 2: Black Mask with White Text (Multiply Blend) */}
            {/* mix-blend-mode: multiply will make the White text show the background, and Black bg stay black */}
            <div className="absolute inset-0 z-10 bg-black mix-blend-multiply flex items-center justify-center">
               <h2 className="text-[10vw] leading-none font-display font-bold text-white tracking-tighter text-center">
                 PERFORMANCE
               </h2>
            </div>

            {/* Layer 3: Outline Text Overlay */}
            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
              <h2 className="text-[10vw] leading-none font-display font-bold text-transparent tracking-tighter text-center"
                  style={{ WebkitTextStroke: "1px rgba(255,255,255,0.3)" }}>
                 PERFORMANCE
              </h2>
            </div>

          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-center max-w-5xl mx-auto w-full">
             {[
               { value: "< 2.8s", title: "0-60 MPH", desc: "ACCELERATION" },
               { value: "210+", title: "TOP SPEED", desc: "MILES PER HOUR" },
               { value: "800+", title: "HORSEPOWER", desc: "PURE POWER" }
             ].map((stat, i) => (
               <motion.div 
                 key={i}
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 transition={{ delay: 0.2 + (i * 0.1), duration: 0.8 }}
                 className="flex flex-col items-center gap-2 group"
               >
                 <span className="text-primary font-mono text-sm tracking-widest">{stat.desc}</span>
                 <h3 className="text-4xl md:text-5xl font-bold text-white group-hover:text-primary transition-colors duration-300 font-display">{stat.value}</h3>
                 <span className="text-white/40 text-sm font-mono tracking-widest">{stat.title}</span>
               </motion.div>
             ))}
          </div>

        </div>
      </div>
    </section>
  );
}
