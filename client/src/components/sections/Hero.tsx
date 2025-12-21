import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import heroImage from "@assets/generated_images/dark_cinematic_matte_black_lamborghini_hero_shot.png";
import ParticleField from "@/components/3d/ParticleField";
import HolographicReveal from "@/components/effects/HolographicReveal";
import Magnetic from "@/components/effects/Magnetic";
import RevealText from "@/components/effects/RevealText";
import { Canvas } from "@react-three/fiber";
import { useWebGL } from "@/hooks/useWebGL";
import { useLanguage } from "@/i18n/LanguageContext";

export default function Hero() {
  const { language } = useLanguage();
  const ref = useRef(null);
  const webglSupported = useWebGL();
  const [showHolographic, setShowHolographic] = useState(true);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  return (
    <section ref={ref} className="h-screen w-full relative overflow-hidden flex items-center justify-center bg-black">
      {/* 3D Background with ParticleField and HolographicReveal */}
      {webglSupported && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
            <group position={[0, 0, 4]}>
              <ParticleField />
            </group>
            {showHolographic && (
              <HolographicReveal onComplete={() => setShowHolographic(false)} />
            )}
          </Canvas>
        </div>
      )}

      <motion.div 
        style={{ y, scale, opacity }}
        className="absolute inset-0 z-0 mix-blend-lighten"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background z-10" />
        <img 
          src={heroImage} 
          alt="Hero Car" 
          className="w-full h-full object-cover opacity-80"
        />
      </motion.div>

      <div className="relative z-10 text-center flex flex-col items-center pointer-events-none mix-blend-difference">
        <motion.div
           initial={{ y: 100, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <RevealText 
            text={language === "fr" ? "CHOISISSEZ" : "CHOOSE"} 
            className="text-6xl md:text-[10rem] font-display font-bold leading-none tracking-tighter text-white justify-center"
            char={true}
          />
        </motion.div>
        
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <RevealText 
            text={language === "fr" ? "VOTRE BÊTE" : "YOUR BEAST"} 
            className="text-6xl md:text-[10rem] font-display font-bold leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/0 justify-center"
            delay={0.2}
            char={true}
          />
        </motion.div>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-8 text-sm md:text-base font-mono tracking-widest text-primary uppercase"
        >
          {language === "fr" ? "Location de Voitures de Luxe" : "Premium Exotic Car Rental"}
        </motion.p>
      </div>

      <Magnetic>
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          onClick={() => document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' })}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-hover pointer-events-auto z-20"
        >
          <span className="text-[10px] tracking-widest uppercase opacity-50 text-white">{language === "fr" ? "Défiler pour Explorer" : "Scroll to Explore"}</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-primary to-transparent" />
        </motion.button>
      </Magnetic>
    </section>
  );
}
