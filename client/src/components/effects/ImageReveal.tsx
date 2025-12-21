import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

interface ImageRevealProps {
  src: string;
  alt: string;
  className?: string;
  direction?: "left" | "right" | "top" | "bottom";
}

export default function ImageReveal({
  src,
  alt,
  className = "",
  direction = "left",
}: ImageRevealProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.3,
  });

  const clipPaths = {
    left: {
      hidden: "inset(0 100% 0 0)",
      visible: "inset(0 0% 0 0)",
    },
    right: {
      hidden: "inset(0 0 0 100%)",
      visible: "inset(0 0 0 0%)",
    },
    top: {
      hidden: "inset(100% 0 0 0)",
      visible: "inset(0% 0 0 0)",
    },
    bottom: {
      hidden: "inset(0 0 100% 0)",
      visible: "inset(0 0 0% 0)",
    },
  };

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        className="absolute inset-0 bg-primary z-20"
        initial={{ scaleX: direction === "left" || direction === "right" ? 1 : 0, scaleY: direction === "top" || direction === "bottom" ? 1 : 0 }}
        animate={inView ? { 
          scaleX: direction === "left" || direction === "right" ? 0 : 1, 
          scaleY: direction === "top" || direction === "bottom" ? 0 : 1,
        } : {}}
        transition={{ 
          duration: 0.8, 
          ease: [0.22, 1, 0.36, 1],
          delay: 0.2,
        }}
        style={{ 
          transformOrigin: direction === "left" ? "right" : direction === "right" ? "left" : direction === "top" ? "bottom" : "top",
        }}
      />
      
      <motion.img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        initial={{ scale: 1.4, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : {}}
        transition={{ 
          duration: 1.2, 
          ease: [0.22, 1, 0.36, 1],
          delay: 0.4,
        }}
      />
    </div>
  );
}
