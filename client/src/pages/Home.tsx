import Performance from "@/components/sections/Performance";
import GlobalReach from "@/components/sections/GlobalReach";
import About from "@/components/sections/About";
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/sections/Hero";
import CarShowcase from "@/components/sections/CarShowcase";
import Experience from "@/components/sections/Experience";
import ExperienceQuiz from "@/components/sections/ExperienceQuiz";
import CarComparison from "@/components/sections/CarComparison";
import Contact from "@/components/sections/Contact";
import CustomCursor from "@/components/layout/CustomCursor";
import MarqueeText from "@/components/effects/MarqueeText";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Noise from "@/components/layout/Noise";
import Magnetic from "@/components/effects/Magnetic";
import Preloader from "@/components/layout/Preloader";
import ScrollProgress from "@/components/layout/ScrollProgress";
import RevealText from "@/components/effects/RevealText";
import CursorLight from "@/components/effects/CursorLight";
import VolumetricLight from "@/components/effects/VolumetricLight";
import ScrollTunnel from "@/components/effects/ScrollTunnel";

import FluidBlob from "@/components/3d/FluidBlob";

export default function Home() {
  return (
    <SmoothScroll>
      <div className="bg-background min-h-screen text-foreground selection:bg-primary selection:text-white">
        <Preloader />
        <CustomCursor />
        <CursorLight />
        <ScrollProgress />
        <Noise />
        <Navbar />
        
        <main>
          <Hero />
          <MarqueeText text="PERFORMANCE • LUXURY • VELOCITY • PRECISION" />
          <div className="relative">
            <VolumetricLight position="left" />
            <VolumetricLight position="right" color="rgba(59, 130, 246, 0.1)" />
            <CarShowcase />
          </div>
          <ExperienceQuiz />
          <CarComparison />
          <Experience />
          <Performance />
          <GlobalReach />
          <About />
          
          <section className="min-h-screen flex flex-col items-center justify-center bg-black relative overflow-hidden">
            {/* Scroll Tunnel Effect */}
            <ScrollTunnel />
            
            {/* Gradient Blend - Top */}
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black to-transparent z-20 pointer-events-none" />
            
            <div className="absolute inset-0 z-0">
              <FluidBlob />
            </div>

            <div className="text-center z-10 px-4 flex flex-col items-center pointer-events-none">
              <p className="text-white/80 font-mono tracking-widest uppercase text-sm mb-8">
                IS YOUR DREAM CAR READY TO GO WILD?
              </p>
              
              <h2 className="text-5xl md:text-8xl lg:text-9xl font-display font-bold text-white tracking-tight leading-none mb-4 drop-shadow-2xl">
                Let's work
              </h2>
              <h2 className="text-5xl md:text-8xl lg:text-9xl font-display font-bold text-white tracking-tight leading-none mb-12 drop-shadow-2xl">
                together!
              </h2>
              
              <Magnetic>
                <button 
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex items-center gap-3 px-8 py-4 bg-white text-black rounded-full font-bold tracking-wide hover:scale-105 transition-transform cursor-hover pointer-events-auto"
                >
                  <span>↓</span>
                  <span>CONTINUE TO SCROLL</span>
                  <span>↓</span>
                </button>
              </Magnetic>
            </div>
            
            {/* Gradient Blend - Bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent z-20 pointer-events-none" />
          </section>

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
    </SmoothScroll>
  );
}
