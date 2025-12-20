import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import CustomCursor from "@/components/CustomCursor";
import Noise from "@/components/Noise";
import FilmGrain from "@/components/FilmGrain";
import ScrollStory from "@/components/ScrollStory";
import Contact from "@/components/Contact";
import Magnetic from "@/components/Magnetic";

function HeroSection() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="h-screen relative flex items-center justify-center overflow-hidden bg-black">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-purple-950/20 to-black" />
      
      <motion.div
        className="absolute inset-0 opacity-30"
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/30 via-transparent to-transparent" />
      </motion.div>

      <div className="relative z-10 text-center px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoaded ? 1 : 0 }}
          transition={{ duration: 1 }}
        >
          <motion.p
            className="text-primary font-mono tracking-[0.5em] uppercase text-xs mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            Premium Exotic Car Rental
          </motion.p>

          <motion.h1
            className="text-6xl md:text-9xl lg:text-[12rem] font-display font-bold text-white tracking-tighter leading-none mb-4"
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            LUSION
          </motion.h1>

          <motion.div
            className="flex items-center justify-center gap-4 mb-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
          >
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-primary" />
            <span className="text-2xl md:text-4xl font-display text-primary tracking-widest">CARS</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-primary" />
          </motion.div>

          <motion.p
            className="text-white/50 text-lg md:text-xl max-w-xl mx-auto font-light"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.8 }}
          >
            Experience the extraordinary. Drive the dream.
          </motion.p>
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
      >
        <div className="flex flex-col items-center gap-3 text-white/40">
          <span className="text-xs font-mono tracking-[0.3em] uppercase">Scroll to explore</span>
          <motion.div
            className="w-5 h-8 rounded-full border border-white/20 flex justify-center pt-1.5"
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <motion.div
              className="w-0.5 h-2 bg-primary rounded-full"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function MarqueeSection() {
  return (
    <section className="py-8 bg-black border-y border-white/10 overflow-hidden">
      <motion.div
        className="flex whitespace-nowrap"
        animate={{ x: [0, -1920] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      >
        {[...Array(4)].map((_, i) => (
          <span key={i} className="text-7xl md:text-9xl font-display font-bold text-white/5 mx-8 tracking-tighter">
            LUXURY • POWER • PRECISION • SPEED • ELEGANCE • PERFORMANCE •
          </span>
        ))}
      </motion.div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center bg-primary relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.3)_100%)]" />
      
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </motion.div>

      <div className="relative z-10 text-center px-4">
        <motion.p
          className="text-white/80 font-mono tracking-[0.3em] uppercase text-sm mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          Is your dream car ready to go wild?
        </motion.p>

        <motion.h2
          className="text-5xl md:text-8xl lg:text-9xl font-display font-bold text-white tracking-tight leading-none mb-4"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          Let's work
        </motion.h2>
        <motion.h2
          className="text-5xl md:text-8xl lg:text-9xl font-display font-bold text-white tracking-tight leading-none mb-12"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          together!
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <Magnetic>
            <button
              onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
              className="flex items-center gap-3 px-8 py-4 bg-white text-black rounded-full font-bold tracking-wide hover:scale-105 transition-transform cursor-hover"
            >
              <span>↓</span>
              <span>CONTINUE TO SCROLL</span>
              <span>↓</span>
            </button>
          </Magnetic>
        </motion.div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="bg-black min-h-screen text-foreground selection:bg-primary selection:text-white">
      <CustomCursor />
      <Noise />
      <FilmGrain />
      <Navbar />

      <main>
        <HeroSection />
        <MarqueeSection />
        <ScrollStory />
        <CTASection />
        <Contact />

        <footer className="bg-black py-12 px-6 border-t border-white/10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-end gap-8">
            <div>
              <h3 className="text-2xl font-display font-bold mb-4">LUSION.CARS</h3>
              <p className="text-muted-foreground text-sm max-w-xs">
                Redefining the art of motion. The world's most exclusive car rental service.
              </p>
            </div>
            <div className="flex gap-8 text-sm text-muted-foreground">
              <Magnetic>
                <a href="#" className="hover:text-primary transition-colors cursor-hover block p-2">Instagram</a>
              </Magnetic>
              <Magnetic>
                <a href="#" className="hover:text-primary transition-colors cursor-hover block p-2">Twitter</a>
              </Magnetic>
              <Magnetic>
                <a href="#" className="hover:text-primary transition-colors cursor-hover block p-2">LinkedIn</a>
              </Magnetic>
            </div>
            <div className="text-xs text-muted-foreground/50">
              © 2024 LUSION CARS. ALL RIGHTS RESERVED.
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
