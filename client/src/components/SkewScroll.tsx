import { motion, useScroll, useVelocity, useSpring, useTransform } from "framer-motion";
import { ReactNode } from "react";

export default function SkewScroll({ children }: { children: ReactNode }) {
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400
  });

  const skewY = useTransform(smoothVelocity, [-1000, 1000], [-5, 5]);

  return (
    <motion.div style={{ skewY, transformOrigin: "center center" }}>
      {children}
    </motion.div>
  );
}
