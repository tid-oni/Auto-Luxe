import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";

const chars = "-_~`!@#$%^&*()+=[]{}|;:,.<>?/";

export default function TextScramble({ 
  text, 
  className = "", 
  scrambleSpeed = 50,
  revealSpeed = 100,
  trigger = "hover" // "hover" | "view"
}: { 
  text: string; 
  className?: string;
  scrambleSpeed?: number;
  revealSpeed?: number;
  trigger?: "hover" | "view";
}) {
  const [displayText, setDisplayText] = useState(text);
  const [isScrambling, setIsScrambling] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startScramble = () => {
    if (isScrambling) return;
    setIsScrambling(true);

    let iteration = 0;
    clearInterval(intervalRef.current!);

    intervalRef.current = setInterval(() => {
      setDisplayText((prev) =>
        text
          .split("")
          .map((letter, index) => {
            if (index < iteration) {
              return text[index];
            }
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );

      if (iteration >= text.length) {
        clearInterval(intervalRef.current!);
        setIsScrambling(false);
      }

      iteration += 1 / 3;
    }, 30);
  };

  const handleMouseEnter = () => {
    if (trigger === "hover") startScramble();
  };

  return (
    <motion.span
      className={`inline-block cursor-default ${className}`}
      onMouseEnter={handleMouseEnter}
      onViewportEnter={() => {
        if (trigger === "view") startScramble();
      }}
    >
      {displayText}
    </motion.span>
  );
}
