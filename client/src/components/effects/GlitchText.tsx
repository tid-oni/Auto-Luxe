import { motion } from "framer-motion";
import { useState, useEffect } from "react";

interface GlitchTextProps {
  children: string;
  className?: string;
  intensity?: number;
}

export default function GlitchText({
  children,
  className = "",
  intensity = 1,
}: GlitchTextProps) {
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    const glitchInterval = setInterval(() => {
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), 150 * intensity);
    }, 3000 + Math.random() * 2000);

    return () => clearInterval(glitchInterval);
  }, [intensity]);

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      
      {isGlitching && (
        <>
          <motion.span
            className="absolute inset-0 text-cyan-500 z-20"
            initial={{ x: 0, opacity: 0 }}
            animate={{ 
              x: [-2, 2, -1, 1, 0],
              opacity: [0, 0.8, 0.4, 0.8, 0],
            }}
            transition={{ duration: 0.15 }}
            style={{ clipPath: "inset(20% 0 40% 0)" }}
          >
            {children}
          </motion.span>
          <motion.span
            className="absolute inset-0 text-red-500 z-20"
            initial={{ x: 0, opacity: 0 }}
            animate={{ 
              x: [2, -2, 1, -1, 0],
              opacity: [0, 0.8, 0.4, 0.8, 0],
            }}
            transition={{ duration: 0.15 }}
            style={{ clipPath: "inset(60% 0 0 0)" }}
          >
            {children}
          </motion.span>
        </>
      )}
    </span>
  );
}
