import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import RevealText from "@/components/RevealText";
import FloatingShape from "@/components/3d/FloatingShapes";

export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const steps = [
    {
      id: "01",
      title: "SELECT YOUR MACHINE",
      description: "Browse our curated collection of the world's most exclusive supercars. From Italian thoroughbreds to German engineering masterpieces.",
    },
    {
      id: "02",
      title: "CONCIERGE DELIVERY",
      description: "We bring the vehicle to you. Whether it's your private residence, a 5-star hotel, or a private jet terminal. White-glove service included.",
    },
    {
      id: "03",
      title: "THE DRIVE",
      description: "Experience pure adrenaline. No mileage limits on select models. 24/7 roadside assistance and comprehensive insurance coverage.",
    },
    {
      id: "04",
      title: "SEAMLESS RETURN",
      description: "When your journey ends, simply park the car. We handle the pickup, cleaning, and maintenance. Your only job is to drive.",
    },
  ];

  return (
    <section ref={containerRef} id="experience" className="bg-black text-white relative min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-12">
        <div className="flex flex-col lg:flex-row">
          {/* Sticky Left Column */}
          <div className="lg:w-1/2 lg:h-screen lg:sticky lg:top-0 flex flex-col justify-center py-20 lg:py-0 overflow-hidden">
             {/* 3D Background Elements */}
             <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
              <Canvas camera={{ position: [0, 0, 5] }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />
                <FloatingShape position={[-2, 1, 0]} color="#7c3aed" speed={1} />
                <FloatingShape position={[2, -1, -2]} color="#2563eb" speed={0.7} />
                <FloatingShape position={[0, 0, -3]} color="#ffffff" speed={0.5} />
              </Canvas>
            </div>

            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative z-10"
            >
              <div className="relative mb-12">
                <div className="overflow-hidden">
                  <motion.h2 
                    initial={{ y: 100 }}
                    whileInView={{ y: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="text-6xl md:text-8xl font-display font-bold leading-none tracking-tighter"
                  >
                    THE
                  </motion.h2>
                </div>
                <div className="overflow-hidden">
                  <motion.h2 
                    initial={{ y: 100 }}
                    whileInView={{ y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="text-6xl md:text-8xl font-display font-bold leading-none tracking-tighter"
                  >
                    EXPERIENCE
                  </motion.h2>
                </div>
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: 120 }}
                  transition={{ duration: 1, delay: 0.5, ease: "circOut" }}
                  className="h-2 bg-primary mt-6 rounded-full"
                />
              </div>
              
              <p className="text-xl text-muted-foreground max-w-md leading-relaxed">
                We've redesigned the rental process to be as exceptional as the cars themselves.
              </p>
            </motion.div>
          </div>

          {/* Scrolling Right Column */}
          <div className="lg:w-1/2 pb-32 lg:py-32 relative">
            {/* Vertical Timeline Line */}
            <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-white/10 to-transparent hidden lg:block" />
            
            <div className="space-y-48 mt-24">
              {steps.map((step, index) => (
                <StepCard key={step.id} step={step} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StepCard({ step, index }: { step: any, index: number }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start center", "end center"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.2, 1, 0.2]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 0.95]);
  const x = useTransform(scrollYProgress, [0, 0.5, 1], [30, 0, 0]);
  const dotScale = useTransform(scrollYProgress, [0.3, 0.5, 0.7], [0, 1, 0]);

  return (
    <motion.div
      ref={ref}
      style={{ opacity, scale, x }}
      className="relative pl-12 lg:pl-24"
    >
      {/* Active Indicator Dot - Positioned on the timeline */}
      <motion.div 
        style={{ scale: dotScale }}
        className="absolute left-[-6px] top-[2.5rem] w-3 h-3 bg-primary rounded-full hidden lg:block shadow-[0_0_20px_rgba(124,58,237,1)] ring-2 ring-black"
      />

      <div className="relative z-10 group">
        <div className="text-[6rem] md:text-[8rem] font-display font-bold text-white/5 leading-none select-none absolute -top-16 -left-8 -z-10 transition-colors duration-500 group-hover:text-white/10">
          {step.id}
        </div>
        
        <h3 className="text-3xl md:text-4xl font-display font-bold mb-6 text-white group-hover:text-primary transition-colors duration-300">
          {step.title}
        </h3>
        <p className="text-muted-foreground text-lg leading-relaxed max-w-md">
          {step.description}
        </p>
      </div>
    </motion.div>
  );
}
