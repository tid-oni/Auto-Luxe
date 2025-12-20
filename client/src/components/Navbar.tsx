import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, X } from "lucide-react";
import { useState } from "react";
import Magnetic from "@/components/Magnetic";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 px-6 md:px-12 py-8 flex justify-between items-start pointer-events-none text-white mix-blend-difference">
        {/* Logo */}
        <div className="pointer-events-auto">
          <Magnetic>
            <Link href="/" className="block">
               <span className="text-xl md:text-2xl font-bold font-display tracking-wider">LUSION</span>
            </Link>
          </Magnetic>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3 pointer-events-auto">
          {/* Minus Button - Just a visual element in Lusion usually, or minimizes something. We'll make it a decorative interaction for now or back/home. */}
          <Magnetic>
            <button className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center bg-transparent hover:bg-white hover:text-black transition-all duration-300 group cursor-hover backdrop-blur-sm">
              <Minus className="w-4 h-4" />
            </button>
          </Magnetic>

          {/* Let's Talk Button */}
          <Magnetic>
            <button 
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="relative h-10 px-6 rounded-full border border-white/30 flex items-center gap-2 bg-transparent overflow-hidden transition-all duration-300 text-[10px] md:text-xs font-bold tracking-widest uppercase group cursor-hover backdrop-blur-sm"
            >
              <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0" />
              <span className="relative z-10 group-hover:text-black transition-colors duration-300">LET'S TALK</span>
              <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-green-500 group-hover:bg-black transition-colors duration-300" />
            </button>
          </Magnetic>

          {/* Menu Button */}
          <Magnetic>
            <button 
              onClick={() => setIsOpen(true)}
              className="relative h-10 px-6 rounded-full border border-white/30 flex items-center bg-transparent overflow-hidden transition-all duration-300 text-[10px] md:text-xs font-bold tracking-widest uppercase group cursor-hover backdrop-blur-sm"
            >
              <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0" />
              <span className="relative z-10 group-hover:text-black transition-colors duration-300">MENU ••</span>
            </button>
          </Magnetic>
        </div>
      </nav>

      {/* Full Screen Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
           <MenuOverlay onClose={() => setIsOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

function MenuOverlay({ onClose }: { onClose: () => void }) {
  const menuItems = [
    { label: "FLEET", id: "fleet" },
    { label: "EXPERIENCE", id: "experience" },
    { label: "PERFORMANCE", id: "performance" },
    { label: "ABOUT", id: "about" },
    { label: "CONTACT", id: "contact" }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[60] bg-black text-white flex flex-col"
    >
      {/* Menu Header */}
      <div className="w-full px-6 md:px-12 py-8 flex justify-between items-start">
        <span className="text-xl md:text-2xl font-bold font-display tracking-wider text-white/50">LUSION</span>
        <Magnetic>
          <button 
            onClick={onClose}
            className="h-10 px-6 rounded-full border border-white/20 flex items-center gap-2 bg-white text-black hover:bg-transparent hover:text-white hover:border-white/50 transition-all duration-300 text-[10px] md:text-xs font-bold tracking-widest uppercase cursor-hover"
          >
            CLOSE <X className="w-3 h-3" />
          </button>
        </Magnetic>
      </div>

      {/* Menu Links */}
      <div className="flex-1 flex flex-col justify-center px-6 md:px-12">
        <div className="max-w-7xl mx-auto w-full">
           {menuItems.map((item, index) => (
             <motion.div 
               key={item.id}
               initial={{ y: 50, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               exit={{ y: 50, opacity: 0 }}
               transition={{ duration: 0.5, delay: 0.1 + index * 0.1, ease: [0.22, 1, 0.36, 1] }}
               className="border-b border-white/10 group"
             >
               <a 
                 href={`#${item.id}`}
                 onClick={(e) => {
                   e.preventDefault();
                   onClose();
                   // Wait for exit animation
                   setTimeout(() => {
                     document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
                   }, 500);
                 }}
                 className="block py-8 md:py-12 relative overflow-hidden"
               >
                 <div className="flex items-baseline justify-between group-hover:translate-x-4 transition-transform duration-500 ease-out">
                   <span className="text-4xl md:text-7xl font-display font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50 group-hover:to-white transition-all">
                     {item.label}
                   </span>
                   <span className="text-xs font-mono text-white/30 group-hover:text-primary transition-colors">
                     0{index + 1}
                   </span>
                 </div>
               </a>
             </motion.div>
           ))}
        </div>
      </div>

      {/* Menu Footer */}
      <div className="px-6 md:px-12 py-8 flex justify-between items-end text-xs text-white/30 font-mono uppercase">
        <div className="flex gap-8">
           <a href="#" className="hover:text-white transition-colors">Instagram</a>
           <a href="#" className="hover:text-white transition-colors">Twitter</a>
           <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
        </div>
        <div>
          © 2024 LUSION
        </div>
      </div>
    </motion.div>
  );
}
