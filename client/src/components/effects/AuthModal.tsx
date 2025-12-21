import { motion, AnimatePresence } from "framer-motion";
import { X, LogIn, UserPlus, Mail, Lock, User, Sparkles, Eye, EyeOff, ArrowRight, Check } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { useWebGL } from "@/hooks/useWebGL";
import ParticleField from "@/components/3d/ParticleField";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

type AuthMode = "signin" | "signup";

export default function AuthModal({ isOpen, onClose, message = "Welcome back" }: AuthModalProps) {
  const webglSupported = useWebGL();
  const { login, signup, isLoading, error } = useAuth();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  });
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!formData.email || !formData.password) {
      setLocalError("Please fill in all required fields");
      return;
    }

    try {
      if (mode === "signup") {
        if (!formData.firstName) {
          setLocalError("Please enter your first name");
          return;
        }
        await signup({
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
        });
      } else {
        await login(formData.email, formData.password);
      }
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setFormData({ email: "", password: "", firstName: "", lastName: "" });
      }, 1500);
    } catch (err: any) {
      setLocalError(err.message || "Authentication failed");
    }
  };

  const switchMode = () => {
    setMode(mode === "signin" ? "signup" : "signin");
    setLocalError(null);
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
            <div className="absolute inset-0 opacity-30 pointer-events-none">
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
                <AnimatePresence mode="wait">
                  {success ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="py-12 text-center"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", delay: 0.1 }}
                        className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center"
                      >
                        <Check className="w-10 h-10 text-green-500" />
                      </motion.div>
                      <h3 className="text-2xl font-display font-bold text-white mb-2">
                        {mode === "signup" ? "Account Created!" : "Welcome Back!"}
                      </h3>
                      <p className="text-white/60">Redirecting you now...</p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 0.2, type: "spring" }}
                        className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center"
                      >
                        {mode === "signin" ? (
                          <LogIn className="w-10 h-10 text-primary" />
                        ) : (
                          <UserPlus className="w-10 h-10 text-primary" />
                        )}
                      </motion.div>

                      <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-2xl font-display font-bold text-white text-center mb-2"
                      >
                        {mode === "signin" ? "Welcome Back" : "Create Account"}
                      </motion.h2>

                      <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="text-white/60 text-center mb-6"
                      >
                        {mode === "signin" 
                          ? message 
                          : "Join the exclusive LUSION.CARS experience"}
                      </motion.p>

                      <form onSubmit={handleSubmit} className="space-y-4">
                        <AnimatePresence mode="wait">
                          {mode === "signup" && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="grid grid-cols-2 gap-3"
                            >
                              <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                                <input
                                  type="text"
                                  placeholder="First Name"
                                  value={formData.firstName}
                                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-primary/50 transition-colors"
                                  data-testid="input-first-name"
                                />
                              </div>
                              <div className="relative">
                                <input
                                  type="text"
                                  placeholder="Last Name"
                                  value={formData.lastName}
                                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-white/30 focus:outline-none focus:border-primary/50 transition-colors"
                                  data-testid="input-last-name"
                                />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                          className="relative"
                        >
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                          <input
                            type="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-primary/50 transition-colors"
                            data-testid="input-email"
                          />
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.25 }}
                          className="relative"
                        >
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                          <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-12 text-white placeholder:text-white/30 focus:outline-none focus:border-primary/50 transition-colors"
                            data-testid="input-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/50 transition-colors"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </motion.div>

                        {(localError || error) && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-400 text-sm text-center bg-red-500/10 border border-red-500/20 rounded-lg py-2 px-4"
                          >
                            {localError || error}
                          </motion.div>
                        )}

                        <motion.button
                          type="submit"
                          disabled={isLoading}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full group relative overflow-hidden py-4 px-6 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50"
                          data-testid={mode === "signin" ? "button-login" : "button-signup"}
                        >
                          <span className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                          {isLoading ? (
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                              className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                            />
                          ) : (
                            <>
                              {mode === "signin" ? (
                                <LogIn className="w-5 h-5 relative z-10" />
                              ) : (
                                <UserPlus className="w-5 h-5 relative z-10" />
                              )}
                              <span className="relative z-10">
                                {mode === "signin" ? "Sign In" : "Create Account"}
                              </span>
                              <ArrowRight className="w-4 h-4 relative z-10 opacity-50 group-hover:translate-x-1 transition-transform" />
                            </>
                          )}
                        </motion.button>
                      </form>

                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.35 }}
                        className="mt-6 text-center"
                      >
                        <button
                          type="button"
                          onClick={switchMode}
                          className="text-white/50 hover:text-white transition-colors text-sm"
                          data-testid="button-switch-mode"
                        >
                          {mode === "signin" ? (
                            <>Don't have an account? <span className="text-primary font-semibold">Sign Up</span></>
                          ) : (
                            <>Already have an account? <span className="text-primary font-semibold">Sign In</span></>
                          )}
                        </button>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="mt-6 pt-6 border-t border-white/10"
                      >
                        <div className="flex items-center justify-center gap-2 text-white/30 text-sm">
                          <Sparkles className="w-4 h-4" />
                          Premium access to exclusive vehicles
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
