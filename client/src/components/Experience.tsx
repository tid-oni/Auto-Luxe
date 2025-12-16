import { motion } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import FloatingShape from "./3d/FloatingShapes";
import RevealText from "@/components/RevealText";

export default function Experience() {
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
    <section id="experience" className="py-32 px-4 md:px-12 bg-black text-white relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600 rounded-full blur-[128px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col lg:flex-row gap-24">
          {/* Sticky Left Column */}
          <div className="lg:w-1/2 lg:h-[80vh] lg:sticky lg:top-32 flex flex-col justify-center">
             <div className="absolute inset-0 z-[-1] opacity-50">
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
              className="relative"
            >
              <RevealText text="THE EXPERIENCE" className="text-4xl md:text-7xl font-display font-bold mb-6" />
              <div className="h-1 w-24 bg-primary mb-8" />
              <p className="text-xl text-muted-foreground max-w-md">
                We've redefined the rental process. No paperwork, no waiting lines. Just you and the machine.
              </p>
            </motion.div>
          </div>

          {/* Scrolling Right Column */}
          <div className="lg:w-1/2 space-y-32 pt-12 lg:pt-0">
            {steps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="group cursor-hover relative pl-8 border-l border-white/10"
              >
                <div className="absolute left-0 top-0 -translate-x-1/2 w-3 h-3 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                <div className="text-6xl md:text-8xl font-display font-bold text-white/5 mb-4 group-hover:text-primary/20 transition-colors duration-500">
                  {step.id}
                </div>
                <h3 className="text-2xl md:text-3xl font-display font-bold mb-4 group-hover:text-primary transition-colors">
                  {step.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
