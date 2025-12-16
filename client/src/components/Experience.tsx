import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import FloatingShape from "./3d/FloatingShapes";

export default function Experience() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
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
    <section id="experience" className="relative bg-black text-white">
      <div ref={containerRef} className="relative max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row">
          {/* Sticky Left Column */}
          <div className="w-full md:w-1/2 h-screen sticky top-0 flex flex-col justify-center px-8 md:px-0 z-10 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <h2 className="text-4xl md:text-8xl font-display font-bold mb-6 leading-none">
                THE<br />EXPERIENCE
              </h2>
              <div className="h-1 w-24 bg-primary mb-8" />
              <p className="text-muted-foreground max-w-sm text-lg">
                We've redesigned the rental process to be as exceptional as the cars themselves.
              </p>
            </motion.div>

            {/* Background 3D Elements confined to sticky area */}
            <div className="absolute inset-0 -z-10 opacity-30">
              <Canvas camera={{ position: [0, 0, 5] }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />
                <FloatingShape position={[-1, 0, 0]} color="#7c3aed" speed={0.5} />
                <FloatingShape position={[1.5, 1, -2]} color="#2563eb" speed={0.3} />
              </Canvas>
            </div>
          </div>

          {/* Scrollable Right Column */}
          <div className="w-full md:w-1/2 py-24 md:py-48 px-8 md:px-0">
            <div className="space-y-48">
              {steps.map((step, index) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 100 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-20%" }}
                  transition={{ duration: 0.8 }}
                  className="group cursor-hover relative"
                >
                  <div className="absolute -left-12 top-0 w-[1px] h-full bg-white/10 hidden md:block" />
                  <div className="absolute -left-[49px] top-8 w-3 h-3 bg-primary rounded-full hidden md:block shadow-[0_0_20px_rgba(124,58,237,0.8)]" />
                  
                  <div className="text-8xl md:text-9xl font-display font-bold text-white/5 mb-4 group-hover:text-primary/10 transition-colors duration-500 select-none">
                    {step.id}
                  </div>
                  <h3 className="text-3xl md:text-4xl font-display font-bold mb-6 group-hover:text-primary transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-lg leading-relaxed max-w-md">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
