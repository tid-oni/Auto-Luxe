import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

interface VolumetricLightProps {
  position?: "left" | "right" | "center";
  color?: string;
  intensity?: number;
}

export default function VolumetricLight({ 
  position = "center", 
  color = "rgba(124, 58, 237, 0.15)",
  intensity = 1
}: VolumetricLightProps) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, intensity, intensity, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1, 0.8]);

  const positionStyles = {
    left: { left: "-10%", top: "20%" },
    right: { right: "-10%", top: "30%" },
    center: { left: "50%", top: "10%", transform: "translateX(-50%)" },
  };

  return (
    <motion.div
      ref={ref}
      className="absolute pointer-events-none z-0 w-[800px] h-[1200px]"
      style={{
        ...positionStyles[position],
        opacity,
        scale,
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(
              180deg,
              ${color} 0%,
              transparent 100%
            )
          `,
          clipPath: position === "center" 
            ? "polygon(40% 0%, 60% 0%, 80% 100%, 20% 100%)"
            : position === "left"
              ? "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)"
              : "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)",
          filter: "blur(40px)",
        }}
      />

      <motion.div
        className="absolute inset-0"
        animate={{
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background: `
            linear-gradient(
              180deg,
              rgba(255, 255, 255, 0.1) 0%,
              transparent 50%
            )
          `,
          clipPath: position === "center" 
            ? "polygon(45% 0%, 55% 0%, 70% 100%, 30% 100%)"
            : "polygon(40% 0%, 60% 0%, 85% 100%, 15% 100%)",
          filter: "blur(20px)",
        }}
      />

      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white/30 rounded-full"
          style={{
            left: `${30 + Math.random() * 40}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -100],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: i * 0.5,
            ease: "easeOut",
          }}
        />
      ))}
    </motion.div>
  );
}
