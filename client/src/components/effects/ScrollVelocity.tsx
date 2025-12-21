import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";

interface ScrollVelocityProps {
  children: React.ReactNode;
  baseVelocity?: number;
  className?: string;
}

export default function ScrollVelocity({
  children,
  baseVelocity = 100,
  className = "",
}: ScrollVelocityProps) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useMotionValue(0);
  const lastScrollY = useRef(0);
  const [repetitions, setRepetitions] = useState(4);

  useEffect(() => {
    const updateRepetitions = () => {
      const width = window.innerWidth;
      setRepetitions(Math.ceil(width / 400) + 2);
    };
    updateRepetitions();
    window.addEventListener("resize", updateRepetitions);
    return () => window.removeEventListener("resize", updateRepetitions);
  }, []);

  useEffect(() => {
    let animationFrame: number;
    let lastTime = performance.now();

    const animate = () => {
      const currentTime = performance.now();
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      const currentScrollY = scrollY.get();
      const velocity = (currentScrollY - lastScrollY.current) * 0.5;
      lastScrollY.current = currentScrollY;

      scrollVelocity.set(velocity);

      const moveBy = (baseVelocity + Math.abs(velocity) * 2) * deltaTime;
      const direction = velocity >= 0 ? -1 : 1;
      
      baseX.set((baseX.get() + moveBy * direction) % 100);

      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [baseVelocity, scrollY, scrollVelocity, baseX]);

  const x = useTransform(baseX, (v) => `${v}%`);
  const skewX = useSpring(
    useTransform(scrollVelocity, [-500, 0, 500], [-15, 0, 15]),
    { damping: 50, stiffness: 400 }
  );

  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div
        className="flex gap-8"
        style={{ x, skewX }}
      >
        {Array.from({ length: repetitions }).map((_, i) => (
          <span key={i} className="flex-shrink-0">
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
