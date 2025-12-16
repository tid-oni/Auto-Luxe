import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import Magnetic from "@/components/Magnetic";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    return scrollY.onChange((latest) => {
      const previous = scrollY.getPrevious() || 0;
      if (latest > previous && latest > 150) {
        setHidden(true);
      } else {
        setHidden(false);
      }
    });
  }, [scrollY]);

  return (
    <motion.nav 
      variants={{
        visible: { y: 0 },
        hidden: { y: "-100%" },
      }}
      animate={hidden ? "hidden" : "visible"}
      transition={{ duration: 0.35, ease: "easeInOut" }}
      className="fixed top-0 left-0 w-full z-50 px-6 py-6 flex justify-between items-center mix-blend-difference text-white"
    >
      <Magnetic>
        <Link href="/" className="text-xl md:text-2xl font-display font-bold tracking-tighter hover:text-primary transition-colors cursor-hover relative z-50 block">
          LUSION<span className="text-primary">.</span>CARS
        </Link>
      </Magnetic>

      <div className="hidden md:flex gap-12 font-medium tracking-widest text-xs items-center">
        {["FLEET", "EXPERIENCE", "ABOUT", "CONTACT"].map((item) => (
          <Magnetic key={item}>
            <a
              href={`#${item.toLowerCase()}`}
              className="relative group cursor-hover scroll-smooth block py-2 px-1 uppercase"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(item.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {item}
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-primary transition-all duration-300 group-hover:w-full" />
            </a>
          </Magnetic>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <Magnetic>
          <button className="hidden md:flex items-center gap-2 px-6 py-2 border border-white/20 rounded-full hover:bg-white hover:text-black transition-all duration-300 text-xs tracking-widest uppercase cursor-hover backdrop-blur-sm">
            Book Now
          </button>
        </Magnetic>

        <Magnetic>
          <button
            className="md:hidden z-50 cursor-hover p-2"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X /> : <Menu />}
          </button>
        </Magnetic>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="absolute top-0 left-0 w-full h-screen bg-black flex flex-col items-center justify-center gap-8 text-3xl font-display z-40"
        >
          {["FLEET", "EXPERIENCE", "ABOUT", "CONTACT"].map((item) => (
            <Magnetic key={item}>
              <a 
                href={`#${item.toLowerCase()}`} 
                className="hover:text-primary transition-colors cursor-hover" 
                onClick={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                  document.getElementById(item.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {item}
              </a>
            </Magnetic>
          ))}
        </motion.div>
      )}
    </motion.nav>
  );
}
