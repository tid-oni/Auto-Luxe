import { motion } from "framer-motion";
import { Link } from "wouter";
import DistortedImage from "./3d/DistortedImage";
import SilkFlow from "./3d/SilkFlow";
import Magnetic from "@/components/Magnetic";
import RevealText from "@/components/RevealText";

export default function About() {
  return (
    <section id="about" className="py-32 px-4 md:px-12 bg-black text-white relative overflow-hidden">
      {/* Background Gradient Blend - Top */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black to-transparent z-10 pointer-events-none" />

      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
         <SilkFlow />
      </div>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="flex-1 relative h-[600px] w-full"
        >
          {/* Glass Effect Card instead of Distorted Image for cleaner look over SilkFlow */}
          <div className="absolute inset-0 bg-white/5 backdrop-blur-sm border border-white/10 p-8 flex flex-col justify-end overflow-hidden group">
             <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
             <img 
               src="https://images.unsplash.com/photo-1542282088-fe8426682b8f?q=80&w=1000&auto=format&fit=crop" 
               className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-1000 ease-out" 
               alt="Luxury Car"
             />
             
             <div className="relative z-20">
               <div className="text-6xl font-display font-bold text-white mb-2">10+</div>
               <div className="text-sm font-mono uppercase tracking-widest text-white/70">Years of Excellence</div>
             </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex-1 space-y-8 bg-black/50 backdrop-blur-xl p-8 md:p-12 border border-white/5"
        >
          <RevealText 
            text="BEYOND TRANSPORTATION" 
            className="text-4xl md:text-7xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/50"
            as="h2"
          />
          
          <p className="text-lg text-white/70 leading-relaxed">
            Lusion Cars wasn't founded to just rent cars. We were founded to provide access to automotive art. Our fleet is curated not by price, but by emotion.
          </p>
          <p className="text-lg text-white/70 leading-relaxed">
            From the raw mechanical feel of a Porsche GT3 to the refined grand touring of a Bentley, every vehicle in our collection tells a story. We invite you to be part of the next chapter.
          </p>
          
          <div className="pt-8">
            <Magnetic>
              <button 
                onClick={() => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 border border-white/20 rounded-full hover:bg-white hover:text-black transition-all duration-300 font-bold tracking-wide cursor-hover group relative overflow-hidden"
              >
                <span className="relative z-10">OUR PHILOSOPHY</span>
                <div className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0" />
              </button>
            </Magnetic>
          </div>
        </motion.div>
      </div>

       {/* Background Gradient Blend - Bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none" />
    </section>
  );
}
