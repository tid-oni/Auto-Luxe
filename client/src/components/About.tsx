import { motion } from "framer-motion";
import { Link } from "wouter";
import DistortedImage from "./3d/DistortedImage";
import Magnetic from "@/components/Magnetic";
import RevealText from "@/components/RevealText";
import TextScramble from "@/components/TextScramble";

export default function About() {
  return (
    <section id="about" className="py-32 px-4 md:px-12 bg-white text-black relative">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="flex-1 relative h-[600px] w-full"
        >
          <DistortedImage src="https://images.unsplash.com/photo-1542282088-fe8426682b8f?q=80&w=1000&auto=format&fit=crop" />
          
          <div className="absolute -bottom-8 -right-8 w-64 h-64 bg-black text-white p-8 hidden md:flex flex-col justify-center">
            <div className="text-4xl font-display font-bold text-primary mb-2">
              <TextScramble text="10+" trigger="view" />
            </div>
            <div className="text-sm font-mono uppercase tracking-widest text-white/60">Years of Excellence</div>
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
            className="text-4xl md:text-7xl font-display font-bold text-black"
            as="h2"
          />
          
          <p className="text-lg text-neutral-600 leading-relaxed">
            <TextScramble text="Lusion Cars" className="text-black font-bold" /> wasn't founded to just rent cars. We were founded to provide access to automotive art. Our fleet is curated not by price, but by <TextScramble text="emotion" className="text-primary" />.
          </p>
          <p className="text-lg text-neutral-600 leading-relaxed">
            From the raw mechanical feel of a Porsche GT3 to the refined grand touring of a Bentley, every vehicle in our collection tells a story. We invite you to be part of the next <TextScramble text="chapter" className="text-black" />.
          </p>
          
          <div className="pt-8">
            <Magnetic>
              <button 
                onClick={() => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 border border-black/20 rounded-full hover:bg-black hover:text-white transition-all duration-300 font-bold tracking-wide cursor-hover group relative overflow-hidden"
              >
                <span className="relative z-10">OUR PHILOSOPHY</span>
                <div className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0" />
              </button>
            </Magnetic>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
