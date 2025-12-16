import { motion, Variants, HTMLMotionProps } from "framer-motion";
import { ElementType } from "react";

interface RevealTextProps {
  text: string;
  className?: string;
  delay?: number;
  as?: ElementType;
  char?: boolean;
}

export default function RevealText({ 
  text, 
  className = "", 
  delay = 0, 
  as: Component = "div",
  char = false
}: RevealTextProps) {
  
  // Split by words or characters based on prop
  const items = char ? text.split("") : text.split(" ");
  
  // Handle space for char splitting (preserve spaces)
  const renderItems = char 
    ? items.map(item => item === " " ? "\u00A0" : item) 
    : items;

  const container: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number = 1) => ({
      opacity: 1,
      transition: { 
        staggerChildren: char ? 0.03 : 0.12, 
        delayChildren: 0.04 * i + delay 
      },
    }),
  };

  const child: Variants = {
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100,
      },
    },
    hidden: {
      opacity: 0,
      y: 20,
      rotateX: char ? 90 : 0,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100,
      },
    },
  };

  // Dynamically create a motion component
  const MotionComponent = motion.create(Component as any);

  return (
    <MotionComponent
      style={{ overflow: "hidden", display: "flex", flexWrap: "wrap" }}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className={className}
    >
      {renderItems.map((item: string, index: number) => (
        <motion.span 
          variants={child} 
          style={{ 
            marginRight: char ? "0" : "0.25em",
            display: "inline-block",
            transformStyle: "preserve-3d" 
          }} 
          key={index}
        >
          {item}
        </motion.span>
      ))}
    </MotionComponent>
  );
}
