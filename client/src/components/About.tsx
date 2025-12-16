import { motion } from "framer-motion";
import { Link } from "wouter";
import DistortedImage from "./3d/DistortedImage";
import Magnetic from "@/components/Magnetic";
import RevealText from "@/components/RevealText";
import ScrambleText from "@/components/ScrambleText";

export default function About() {
  return (
    <section id="about" className="py-32 px-4 md:px-12 bg-background text-white relative">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="flex-1 relative h-[600px] w-full"
        >
          <DistortedImage src="https://images.unsplash.com/photo-1542282088-fe8426682b8f?q=80&w=1000&auto=format&fit=crop" />
          
          <div className="absolute -bottom-8 -right-8 w-64 h-64 bg-secondary p-8 border border-white/10 hidden md:flex flex-col justify-center backdrop-blur-md bg-opacity-80">
            <div className="text-4xl font-display font-bold text-primary mb-2">
              <ScrambleText text="10+" hover={true} />
            </div>
            <div className="text-sm font-mono uppercase tracking-widest text-muted-foreground">
              <ScrambleText text="Years of Excellence" hover={true} delay={0.5} />
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex-1 space-y-8"
        >
          <RevealText 
            text="BEYOND TRANSPORTATION" 
            className="text-4xl md:text-7xl font-display font-bold"
            as="h2"
          />
          
          <p className="text-lg text-muted-foreground leading-relaxed">
            <ScrambleText text="Lusion Cars wasn't founded to just rent cars. We were founded to provide access to automotive art. Our fleet is curated not by price, but by emotion." hover={false} delay={0.5} />
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed">
            <ScrambleText text="From the raw mechanical feel of a Porsche GT3 to the refined grand touring of a Bentley, every vehicle in our collection tells a story. We invite you to be part of the next chapter." hover={false} delay={1.5} />
          </p>
          
          <div className="pt-8">
            <Magnetic>
              <button 
                onClick={() => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 border border-white/20 rounded-full hover:bg-white hover:text-black transition-all duration-300 font-bold tracking-wide cursor-hover group relative overflow-hidden"
              >
                <span className="relative z-10"><ScrambleText text="OUR PHILOSOPHY" hover={true} /></span>
                <div className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0" />
              </button>
            </Magnetic>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
