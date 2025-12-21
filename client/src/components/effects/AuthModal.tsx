import { motion, AnimatePresence } from "framer-motion";
import { X, LogIn, User, Sparkles } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { useWebGL } from "@/hooks/useWebGL";
import ParticleField from "@/components/3d/ParticleField";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

export default function AuthModal({ isOpen, onClose, message = "Please log in to continue" }: AuthModalProps) {
  const webglSupported = useWebGL();

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" />

          {webglSupported && (
            <div className="absolute inset-0 opacity-40 pointer-events-none">
              <Canvas camera={{ position: [0, 0, 1] }}>
                <ParticleField />
              </Canvas>
            </div>
          )}

          <motion.div
            initial={{ scale: 0.8, y: 50, rotateX: -15 }}
            animate={{ scale: 1, y: 0, rotateX: 0 }}
            exit={{ scale: 0.8, y: 50, rotateX: 15 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden"
            style={{ perspective: "1000px" }}
          >
            <div className="relative bg-gradient-to-br from-zinc-900/95 via-black/95 to-zinc-900/95 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 rounded-3xl" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-colors z-10"
                data-testid="button-close-auth-modal"
              >
                <X size={18} />
              </button>

              <div className="relative z-10">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center"
                >
                  <User className="w-10 h-10 text-primary" />
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-2xl font-display font-bold text-white text-center mb-2"
                >
                  Welcome to LUSION.CARS
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="text-white/60 text-center mb-8"
                >
                  {message}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-4"
                >
                  <button
                    onClick={handleLogin}
                    data-testid="button-login"
                    className="w-full group relative overflow-hidden py-4 px-6 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3"
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                    <LogIn className="w-5 h-5 relative z-10" />
                    <span className="relative z-10">Sign In / Create Account</span>
                    <Sparkles className="w-4 h-4 relative z-10 opacity-50" />
                  </button>

                  <p className="text-white/40 text-center text-sm">
                    Sign in with Google, GitHub, Apple, or email
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="mt-8 pt-6 border-t border-white/10"
                >
                  <div className="flex items-center justify-center gap-2 text-white/30 text-sm">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Secure authentication powered by Replit
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
