import { Link } from "wouter";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import Magnetic from "@/components/Magnetic";
import ScrambleText from "@/components/ScrambleText";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 w-full z-40 px-6 py-6 flex justify-between items-center mix-blend-difference text-white">
      <Link href="/" className="text-2xl font-display font-bold tracking-tighter hover:text-primary transition-colors cursor-hover relative z-50 flex items-center gap-1">
        <ScrambleText text="LUSION" hover={true} />
        <span className="text-primary">.</span>
        <ScrambleText text="CARS" hover={true} delay={0.2} />
      </Link>

      <div className="hidden md:flex gap-12 font-medium tracking-wide text-sm items-center">
        {["FLEET", "EXPERIENCE", "ABOUT", "CONTACT"].map((item) => (
          <Magnetic key={item}>
            <a
              href={`#${item.toLowerCase()}`}
              className="relative group cursor-hover scroll-smooth block py-2 px-1"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(item.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <ScrambleText text={item} hover={true} />
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-primary transition-all group-hover:w-full" />
            </a>
          </Magnetic>
        ))}
      </div>

      <button
        className="md:hidden z-50 cursor-hover"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X /> : <Menu />}
      </button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="absolute top-0 left-0 w-full h-screen bg-background flex flex-col items-center justify-center gap-8 text-2xl font-display z-40"
        >
          {["FLEET", "EXPERIENCE", "ABOUT", "CONTACT"].map((item) => (
            <a 
              key={item} 
              href={`#${item.toLowerCase()}`} 
              className="hover:text-primary transition-colors" 
              onClick={(e) => {
                e.preventDefault();
                setIsOpen(false);
                document.getElementById(item.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {item}
            </a>
          ))}
        </motion.div>
      )}
    </nav>
  );
}
