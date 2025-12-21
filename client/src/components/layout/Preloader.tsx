import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Preloader() {
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 2000;
    const steps = 100;
    const interval = duration / steps;

    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          // Small delay before removing the preloader
          setTimeout(() => setLoading(false), 200); 
          return 100;
        }
        return prev + 1;
      });
    }, interval);

    return () => {
      clearInterval(timer);
    };
  }, []);

  return (
    <AnimatePresence mode="wait">
      {loading && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black text-white overflow-hidden"
          initial="initial"
          animate="enter"
          exit="exit"
          variants={{
            initial: { y: 0 },
            enter: { y: 0 },
            exit: { 
              y: "-100%",
              transition: { 
                duration: 1,
                ease: [0.76, 0, 0.24, 1],
                delay: 0.2
              }
            }
          }}
        >
          <motion.div 
            className="relative z-10 flex flex-col items-center"
            variants={{
              initial: { opacity: 0 },
              enter: { opacity: 1 },
              exit: { 
                opacity: 0,
                y: -20,
                transition: { duration: 0.3, ease: "easeOut" }
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[12vw] font-display font-bold tabular-nums leading-none tracking-tighter"
            >
              {count}%
            </motion.div>
          </motion.div>
          
          <motion.div 
            className="absolute bottom-12 left-12 text-sm font-mono uppercase tracking-widest flex items-center gap-4"
            variants={{
              initial: { opacity: 0 },
              enter: { opacity: 1, transition: { delay: 0.2 } },
              exit: { 
                opacity: 0,
                transition: { duration: 0.3 }
              }
            }}
          >
            <div className="w-2 h-2 bg-primary animate-pulse rounded-full" />
            Initializing Lusion Engine
          </motion.div>

          {/* Background Grid */}
          <motion.div 
             className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" 
             variants={{
                exit: { opacity: 0, transition: { duration: 0.3 } }
             }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
