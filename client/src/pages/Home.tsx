import Performance from "@/components/Performance";
import Innovation from "@/components/Innovation";
import Engineering from "@/components/Engineering";
import GlobalReach from "@/components/GlobalReach";
import About from "@/components/About";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CarShowcase from "@/components/CarShowcase";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";
import CustomCursor from "@/components/CustomCursor";
import MarqueeText from "@/components/MarqueeText";
import SmoothScroll from "@/components/SmoothScroll";
import Noise from "@/components/Noise";
import Magnetic from "@/components/Magnetic";
import Preloader from "@/components/Preloader";
import ScrollProgress from "@/components/ScrollProgress";
import RevealText from "@/components/RevealText";

export default function Home() {
  return (
    <SmoothScroll>
      <div className="bg-background min-h-screen text-foreground selection:bg-primary selection:text-white">
        <Preloader />
        <CustomCursor />
        <ScrollProgress />
        <Noise />
        <Navbar />
        
        <main>
          <Hero />
          <MarqueeText text="PERFORMANCE • LUXURY • VELOCITY • PRECISION" />
          <CarShowcase />
          <Experience />
          <Engineering />
          <Performance />
          <Innovation />
          <GlobalReach />
          <About />
          
          <section className="h-[50vh] flex items-center justify-center bg-secondary relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <div className="text-center z-10 px-4">
              <RevealText 
                text="READY TO DRIVE?" 
                className="text-4xl md:text-8xl font-display font-bold mb-8 justify-center"
              />
              <Magnetic>
                <button 
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-12 py-6 bg-white text-black text-lg font-bold tracking-wider hover:bg-primary hover:text-white transition-all duration-500 cursor-hover relative overflow-hidden group"
                >
                  <span className="relative z-10">BOOK YOUR EXPERIENCE</span>
                  <div className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0" />
                </button>
              </Magnetic>
            </div>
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
