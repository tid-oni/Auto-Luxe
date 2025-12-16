import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";

const CHARS = "-_~=+*!@#$%^&()[]{}|<>;:?/";

export default function ScrambleText({ 
  text, 
  className = "",
  hover = true,
  duration = 0.5,
  delay = 0
}: { 
  text: string, 
  className?: string,
  hover?: boolean,
  duration?: number,
  delay?: number
}) {
  const [displayText, setDisplayText] = useState(text);
  const [isHovered, setIsHovered] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const scramble = () => {
    let iteration = 0;
    
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(() => {
      setDisplayText(prev => 
        text
          .split("")
          .map((letter, index) => {
            if (index < iteration) {
              return text[index];
            }
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join("")
      );
      
      if (iteration >= text.length) { 
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
      
      iteration += 1 / 3;
    }, 30);
  };

  useEffect(() => {
    if (!hover) {
      // If not hover-triggered, run once on mount (with delay)
      const timeout = setTimeout(() => {
        scramble();
      }, delay * 1000);
      return () => clearTimeout(timeout);
    }
  }, [hover, delay]);

  const handleEnter = () => {
    if (hover) {
      setIsHovered(true);
      scramble();
    }
  };

  return (
    <motion.div
      className={className}
      onMouseEnter={handleEnter}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      {displayText}
    </motion.div>
  );
}
