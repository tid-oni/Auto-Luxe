import { motion, useScroll, useTransform } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import FloatingShape from "./3d/FloatingShapes";
import ScrambleText from "@/components/ScrambleText";
import { useRef } from "react";

export default function Experience() {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
  });

  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);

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
    <section ref={targetRef} className="relative h-[300vh] bg-black text-white">
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full blur-[128px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600 rounded-full blur-[128px]" />
        </div>

        {/* 3D Floating Shapes Background */}
        <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
          <Canvas camera={{ position: [0, 0, 5] }}>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} />
            <FloatingShape position={[-2, 1, 0]} color="#7c3aed" speed={1} />
            <FloatingShape position={[2, -1, -2]} color="#2563eb" speed={0.7} />
            <FloatingShape position={[0, 0, -3]} color="#ffffff" speed={0.5} />
          </Canvas>
        </div>

        <div className="max-w-7xl mx-auto w-full px-4 md:px-12 relative z-10 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="text-4xl md:text-7xl font-display font-bold mb-6">
              <ScrambleText text="THE EXPERIENCE" hover={false} />
            </h2>
            <div className="h-1 w-24 bg-primary" />
          </motion.div>
        </div>

        <div className="relative z-10 w-full overflow-hidden">
          <motion.div style={{ x }} className="flex gap-12 px-4 md:px-12 w-[400vw] md:w-[200vw]">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className="w-[80vw] md:w-[40vw] flex-shrink-0 group cursor-hover p-8 border border-white/10 bg-black/50 backdrop-blur-sm rounded-2xl hover:border-primary/50 transition-colors duration-500"
              >
                <div className="text-8xl font-display font-bold text-white/5 mb-8 group-hover:text-primary/20 transition-colors duration-500">
                  {step.id}
                </div>
                <h3 className="text-2xl font-display font-bold mb-4 group-hover:text-primary transition-colors">
                  <ScrambleText text={step.title} hover={true} />
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  <ScrambleText text={step.description} hover={false} delay={0.5 + (index * 0.1)} />
                </p>
              </div>
            ))}
          </motion.div>
        </div>
        
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-2 text-sm text-muted-foreground font-mono uppercase tracking-widest opacity-50">
           <div className="w-12 h-[1px] bg-white"></div>
           Scroll to Explore
           <div className="w-12 h-[1px] bg-white"></div>
        </div>
      </div>
    </section>
  );
}
