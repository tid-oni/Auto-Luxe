import { Link } from "wouter";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { ChevronRight, LogOut, User } from "lucide-react";
import { useState } from "react";
import Magnetic from "@/components/effects/Magnetic";
import { useAuth } from "@/hooks/use-auth";
import AuthModal from "@/components/effects/AuthModal";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  const handleWaveClick = () => {
    if (isAuthenticated) {
      logout();
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 px-6 md:px-12 py-8 flex justify-between items-start pointer-events-none mix-blend-difference text-white">
        <div className="pointer-events-auto">
          <Magnetic>
            <Link href="/" className="block">
               <span className="text-xl md:text-2xl font-bold font-display tracking-wider">LUSION</span>
            </Link>
          </Magnetic>
        </div>

        <div className="flex items-center gap-4 pointer-events-auto">
          <Magnetic>
            <button 
              onClick={handleWaveClick}
              data-testid={isAuthenticated ? "button-logout" : "button-login"}
              className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform duration-300 cursor-hover shadow-lg group relative overflow-hidden"
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full"
                />
              ) : isAuthenticated ? (
                <>
                  {user?.profileImageUrl ? (
                    <img src={user.profileImageUrl} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <User className="w-5 h-5" />
                  )}
                  <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <LogOut className="w-5 h-5 text-white" />
                  </div>
                </>
              ) : (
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
                    d="M2 12 Q8 4 12 12 T22 12"
                    animate={{ 
                      d: [
                        "M2 12 Q8 4 12 12 T22 12",
                        "M2 12 Q8 20 12 12 T22 12"
                      ] 
                    }}
                    transition={{ 
                      duration: 1, 
                      repeat: Infinity, 
                      repeatType: "reverse",
                      ease: "easeInOut" 
                    }}
                  />
                </motion.svg>
              )}
            </button>
          </Magnetic>

          <Magnetic>
            <button 
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="h-12 px-8 rounded-full bg-[#1a1b1e] text-white flex items-center gap-3 hover:scale-105 transition-transform duration-300 shadow-lg cursor-hover"
            >
              <span className="text-xs font-bold tracking-widest uppercase">LET'S TALK</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            </button>
          </Magnetic>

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

            <AnimatePresence>
              {isOpen && (
                <MenuDropdown onClose={() => setIsOpen(false)} />
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        message="Sign in to unlock premium features"
      />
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
    hidden: { opacity: 0, x: 20 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.3 }
    }
  };

  const handleNavClick = (id: string) => {
    onClose();
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="absolute top-16 right-0 bg-white rounded-2xl shadow-2xl overflow-hidden min-w-[280px]"
    >
      <div className="p-6 space-y-1">
        {menuItems.map((item, index) => (
          <motion.button
            key={item.id}
            variants={itemVariants}
            onClick={() => handleNavClick(item.id)}
            className={`w-full flex items-center justify-between py-3 px-4 rounded-xl transition-all duration-200 group ${
              item.active 
                ? "bg-black text-white" 
                : "hover:bg-gray-100 text-gray-600 hover:text-black"
            }`}
            data-testid={`nav-link-${item.id}`}
          >
            <span className="text-sm font-bold tracking-wider">{item.label}</span>
            <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${
              item.active ? "text-white" : "text-gray-400"
            }`} />
          </motion.button>
        ))}
      </div>
      
      <div className="px-6 pb-6 pt-2 border-t border-gray-100">
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span>© 2024 LUSION.CARS</span>
          <span>•</span>
          <span>PREMIUM RENTALS</span>
        </div>
      </div>
    </motion.div>
  );
}
