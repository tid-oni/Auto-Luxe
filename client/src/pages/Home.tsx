import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CarShowcase from "@/components/CarShowcase";
import Experience from "@/components/Experience";
import About from "@/components/About";
import Contact from "@/components/Contact";
import CustomCursor from "@/components/CustomCursor";
import MarqueeText from "@/components/MarqueeText";
import SmoothScroll from "@/components/SmoothScroll";
import Noise from "@/components/Noise";
import Magnetic from "@/components/Magnetic";
import Preloader from "@/components/Preloader";
import ScrollProgress from "@/components/ScrollProgress";
import ScrambleText from "@/components/ScrambleText";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <SmoothScroll>
      <div className="bg-background min-h-screen text-foreground selection:bg-primary selection:text-white">
        <Preloader />
        <CustomCursor />
        <ScrollProgress />
        <Noise />
        <Navbar />
        
        {/* Main Content with z-index to slide over footer */}
        <main className="relative z-10 bg-background shadow-2xl mb-[80vh] md:mb-[50vh]">
          <Hero />
          <MarqueeText text="PERFORMANCE • LUXURY • VELOCITY • PRECISION" />
          <CarShowcase />
          <Experience />
          <About />
          
          <section className="h-[50vh] flex items-center justify-center bg-secondary relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <div className="text-center z-10 px-4">
              <motion.h2 
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-4xl md:text-8xl font-display font-bold mb-8"
              >
                <ScrambleText text="READY TO DRIVE?" hover={false} />
              </motion.h2>
              <Magnetic>
                <button 
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-12 py-6 bg-white text-black text-lg font-bold tracking-wider hover:bg-primary hover:text-white transition-all duration-500 cursor-hover relative overflow-hidden group"
                >
                  <span className="relative z-10"><ScrambleText text="BOOK YOUR EXPERIENCE" hover={true} /></span>
                  <div className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0" />
                </button>
              </Magnetic>
            </div>
          </section>

          <Contact />
        </main>

        {/* Fixed Footer Reveal */}
        <footer className="fixed bottom-0 left-0 w-full h-[80vh] md:h-[50vh] bg-black py-12 px-6 border-t border-white/10 z-0 flex flex-col justify-end pb-12">
          <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row justify-between items-end gap-8">
            <div className="space-y-4">
              <h3 className="text-4xl md:text-8xl font-display font-bold mb-4 text-white/90">
                <ScrambleText text="LUSION.CARS" hover={true} />
              </h3>
              <p className="text-muted-foreground text-sm max-w-xs">
                <ScrambleText text="Redefining the art of motion. The world's most exclusive car rental service." hover={false} delay={0.5} />
              </p>
            </div>
            
            <div className="flex flex-col md:items-end gap-8">
              <div className="flex gap-8 text-sm text-muted-foreground uppercase tracking-widest font-mono">
                {["Instagram", "Twitter", "LinkedIn"].map((social, i) => (
                  <a key={social} href="#" className="hover:text-primary transition-colors cursor-hover">
                    <ScrambleText text={social} hover={true} delay={0.2 * i} />
                  </a>
                ))}
              </div>
              <div className="text-xs text-muted-foreground/50 font-mono">
                © 2024 LUSION CARS. ALL RIGHTS RESERVED.
              </div>
            </div>
          </div>
          
          {/* Footer Background Effect */}
          <div className="absolute inset-0 z-[-1] opacity-20">
             {/* You could put another 3D scene here if desired */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary rounded-full blur-[150px]" />
          </div>
        </footer>
      </div>
    </SmoothScroll>
  );
}
