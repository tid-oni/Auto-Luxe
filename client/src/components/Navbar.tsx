import { Link } from "wouter";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { Minus, ChevronRight, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import Magnetic from "@/components/Magnetic";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 px-6 md:px-12 py-8 flex justify-between items-start pointer-events-none mix-blend-difference text-white">
        {/* Logo */}
        <div className="pointer-events-auto">
          <Magnetic>
            <Link href="/" className="block">
               <span className="text-xl md:text-2xl font-bold font-display tracking-wider">LUSION</span>
            </Link>
          </Magnetic>
        </div>

        {/* Right Actions - Grouped Together */}
        <div className="flex items-center gap-4 pointer-events-auto">
          {/* Wave/Minus Button */}
          <Magnetic>
            <button className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform duration-300 cursor-hover shadow-lg group">
               <motion.svg 
                 width="24" 
                 height="24" 
                 viewBox="0 0 24 24" 
                 fill="none" 
                 stroke="currentColor" 
                 strokeWidth="2" 
                 className="w-5 h-5"
               >
                 <motion.path 
                   d="M2 12C2 12 5 8 8 8C11 8 11 16 14 16C17 16 20 12 22 12"
                   animate={{ 
                     d: [
                       "M2 12C2 12 5 8 8 8C11 8 11 16 14 16C17 16 20 12 22 12",
                       "M2 12C2 12 5 16 8 16C11 16 11 8 14 8C17 8 20 12 22 12",
                       "M2 12C2 12 5 8 8 8C11 8 11 16 14 16C17 16 20 12 22 12"
                     ] 
                   }}
                   transition={{ 
                     duration: 2, 
                     repeat: Infinity, 
                     ease: "easeInOut" 
                   }}
                 />
               </motion.svg>
            </button>
          </Magnetic>

          {/* Let's Talk Button */}
          <Magnetic>
            <button 
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="h-12 px-8 rounded-full bg-[#1a1b1e] text-white flex items-center gap-3 hover:scale-105 transition-transform duration-300 shadow-lg cursor-hover"
            >
              <span className="text-xs font-bold tracking-widest uppercase">LET'S TALK</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            </button>
          </Magnetic>

          {/* Menu Button Container with Dropdown */}
          <div className="relative">
            <Magnetic>
              <button 
                onClick={() => setIsOpen(!isOpen)}
                className="h-12 px-8 rounded-full bg-white text-black flex items-center gap-3 hover:scale-105 transition-transform duration-300 shadow-lg cursor-hover z-50 relative"
              >
                <span className="text-xs font-bold tracking-widest uppercase w-12 text-center">
                  {isOpen ? "CLOSE" : "MENU"}
                </span>
                <span className="font-bold text-lg leading-none mb-1">
                  {isOpen ? ":" : "••"}
                </span>
              </button>
            </Magnetic>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {isOpen && (
                <MenuDropdown onClose={() => setIsOpen(false)} />
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>
    </>
  );
}

function MenuDropdown({ onClose }: { onClose: () => void }) {
  const menuItems = [
    { label: "HOME", id: "home", active: true },
    { label: "ABOUT US", id: "about" },
    { label: "PROJECTS", id: "fleet" },
    { label: "CONTACT", id: "contact" }
  ];

  const containerVariants: Variants = {
    hidden: { 
      opacity: 0,
      scale: 0.95,
      transformOrigin: "top right",
    },
    visible: { 
      opacity: 1,
      scale: 1,
      transition: { 
        duration: 0.3,
        ease: "easeOut",
        staggerChildren: 0.05
      }
    },
    exit: { 
      opacity: 0,
      scale: 0.95,
      transition: { 
        duration: 0.2
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { 
      opacity: 0, 
      y: -10 
    },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        type: "spring",
        stiffness: 300, 
        damping: 25
      }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="absolute top-full right-0 mt-4 w-64 bg-transparent z-40 origin-top-right"
    >
      <div className="flex flex-col gap-1.5 p-2 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl">
        {menuItems.map((item) => (
          <motion.a
            key={item.id}
            href={`#${item.id}`}
            variants={itemVariants}
            onClick={(e) => {
              e.preventDefault();
              onClose();
              if (item.id === 'home') {
                 window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                 document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className={`
              relative flex items-center justify-between px-6 py-4 rounded-xl transition-all duration-300 group overflow-hidden
              ${item.active ? 'bg-white text-black shadow-lg' : 'bg-black/80 text-white hover:bg-black'}
            `}
          >
            {/* Slot Machine Text Effect */}
            <div className="relative h-5 overflow-hidden font-display font-bold tracking-wider text-sm z-10">
              <div className="flex flex-col transition-transform duration-300 group-hover:-translate-y-1/2">
                <span className="h-5 flex items-center">{item.label}</span>
                <span className="h-5 flex items-center">{item.label}</span>
              </div>
            </div>
            
            <span className="flex items-center justify-center w-6 h-6 relative z-10">
              {item.active ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </span>
          </motion.a>
        ))}
      </div>
    </motion.div>
  );
}
