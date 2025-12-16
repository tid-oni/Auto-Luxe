import { motion } from "framer-motion";

export default function MarqueeText({ text }: { text: string }) {
  return (
    <div className="relative flex overflow-hidden py-4 bg-primary/5 border-y border-primary/10">
      <motion.div
        className="flex whitespace-nowrap"
        animate={{ x: [0, -1000] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 20,
        }}
      >
        {[...Array(4)].map((_, i) => (
          <span key={i} className="text-[10rem] font-display font-bold text-transparent px-8" style={{ WebkitTextStroke: "1px rgba(255,255,255,0.1)" }}>
            {text} • 
          </span>
        ))}
      </motion.div>
    </div>
  );
}
