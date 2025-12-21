import { motion } from "framer-motion";

interface GradientBlobProps {
  className?: string;
  colors?: string[];
}

export default function GradientBlob({
  className = "",
  colors = ["#7c3aed", "#3b82f6", "#06b6d4"],
}: GradientBlobProps) {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <motion.div
        className="absolute w-[800px] h-[800px] rounded-full opacity-30 blur-3xl"
        style={{
          background: `radial-gradient(circle, ${colors[0]} 0%, transparent 70%)`,
          top: "-20%",
          left: "-10%",
        }}
        animate={{
          x: [0, 100, 50, 0],
          y: [0, 50, 100, 0],
          scale: [1, 1.2, 0.9, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
        style={{
          background: `radial-gradient(circle, ${colors[1]} 0%, transparent 70%)`,
          top: "40%",
          right: "-10%",
        }}
        animate={{
          x: [0, -80, -40, 0],
          y: [0, 80, 40, 0],
          scale: [1, 0.8, 1.1, 1],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full opacity-25 blur-3xl"
        style={{
          background: `radial-gradient(circle, ${colors[2]} 0%, transparent 70%)`,
          bottom: "-10%",
          left: "30%",
        }}
        animate={{
          x: [0, 60, -30, 0],
          y: [0, -60, 30, 0],
          scale: [1, 1.1, 0.9, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}
