import { useRef, useState, useEffect } from "react";
import { motion, useSpring, useMotionValue, useTransform } from "framer-motion";
import RevealText from "@/components/RevealText";
import DistortedImage from "@/components/3d/DistortedImage";

// Import local assets for reliability and style consistency
import img1 from "@assets/generated_images/white_porsche_911_gt3_side_profile_dark_background.png";
import img2 from "@assets/generated_images/red_ferrari_f8_tributo_side_profile_dark_background.png";
import img3 from "@assets/generated_images/blue_mclaren_720s_side_profile_dark_background.png";
import img4 from "@assets/generated_images/black_audi_r8_side_profile_dark_background.png";

const projects = [
  {
    title: "GT3 RS",
    category: "Track Weapon",
    image: img1
  },
  {
    title: "F8 TRIBUTO",
    category: "V12 Legend",
    image: img2
  },
  {
    title: "720S SPIDER",
    category: "Open Top",
    image: img3
  },
  {
    title: "R8 V10",
    category: "Daily Supercar",
    image: img4
  }
];

export default function InteractiveGallery() {
  const [activeProject, setActiveProject] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springConfig = { damping: 20, stiffness: 200 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);
  
  // Rotate based on velocity/movement
  const rotateX = useTransform(y, [0, 500], [15, -15]); // Approximate range
  const rotateY = useTransform(x, [0, 800], [-15, 15]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Relative to the gallery section
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        // Only update if mouse is near or inside (optional, but keeps it cleaner)
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
      }
    };
    
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <section ref={ref} className="py-32 px-4 md:px-12 bg-background relative z-20 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <RevealText text="SELECTED WORKS" className="text-sm font-mono tracking-widest text-muted-foreground mb-4" />
        </div>

        <div className="flex flex-col">
          {projects.map((project, index) => (
            <div 
              key={index}
              onMouseEnter={() => setActiveProject(index)}
              onMouseLeave={() => setActiveProject(null)}
              className="group relative border-t border-white/10 py-12 cursor-hover transition-colors hover:bg-white/5"
            >
              <div className="flex items-center justify-between relative z-10 px-4">
                <h3 className="text-4xl md:text-7xl font-display font-bold text-white/50 group-hover:text-white transition-colors duration-500 group-hover:translate-x-4">
                  {project.title}
                </h3>
                <span className="text-sm font-mono tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                  {project.category}
                </span>
              </div>
            </div>
          ))}
          <div className="border-t border-white/10" />
        </div>
      </div>

      {/* Floating Image Preview */}
      <motion.div
        style={{
          x,
          y,
          opacity: activeProject !== null ? 1 : 0,
          scale: activeProject !== null ? 1 : 0.5,
          rotateX: 0, 
          rotateY: 0,
        }}
        className="pointer-events-none fixed top-0 left-0 w-[400px] h-[250px] z-30 hidden md:block overflow-hidden rounded-lg"
      >
        <div className="relative w-full h-full">
           {projects.map((project, index) => (
             <div 
                key={index}
                className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${activeProject === index ? 'opacity-100' : 'opacity-0'}`}
             >
               <DistortedImage src={project.image} />
             </div>
           ))}
        </div>
      </motion.div>
    </section>
  );
}
