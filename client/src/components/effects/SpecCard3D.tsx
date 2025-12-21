import { motion } from "framer-motion";
import { useState } from "react";

interface SpecCard3DProps {
  label: string;
  value: string;
  icon?: string;
  delay?: number;
}

export default function SpecCard3D({ label, value, icon, delay = 0 }: SpecCard3DProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.div
      className="relative w-full h-24 cursor-pointer perspective-1000"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      onHoverStart={() => setIsFlipped(true)}
      onHoverEnd={() => setIsFlipped(false)}
      style={{ perspective: "1000px" }}
    >
      <motion.div
        className="relative w-full h-full"
        animate={{ rotateX: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/10 to-white/5 border border-white/10 backdrop-blur-sm flex flex-col items-center justify-center gap-1"
          style={{ backfaceVisibility: "hidden" }}
        >
          <span className="text-xs text-muted-foreground uppercase tracking-widest">{label}</span>
          <span className="text-2xl font-bold font-display">{value}</span>
        </div>

        <div
          className="absolute inset-0 rounded-lg bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500/30 backdrop-blur-sm flex flex-col items-center justify-center"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateX(180deg)",
          }}
        >
          <div className="relative">
            <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full" />
            <div className="relative text-center">
              <span className="text-3xl">{icon || "⚡"}</span>
              <motion.div
                className="absolute -inset-4 border border-purple-500/50 rounded-full"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0.2, 0.5],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>
          </div>
          <span className="mt-2 text-xs text-purple-300 font-medium">{label}</span>
        </div>
      </motion.div>

      <motion.div
        className="absolute -inset-px rounded-lg opacity-0 pointer-events-none"
        animate={{ opacity: isFlipped ? 1 : 0 }}
        style={{
          background: "linear-gradient(135deg, rgba(124, 58, 237, 0.3) 0%, transparent 50%)",
          filter: "blur(8px)",
        }}
      />
    </motion.div>
  );
}
