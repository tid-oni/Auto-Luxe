import { motion, AnimatePresence } from "framer-motion";
import { Mail, MapPin, Phone, Check, ArrowDown } from "lucide-react";
import { useState, useRef } from "react";
import LiquidBackground from "@/components/3d/LiquidBackground";
import ForwardWarp from "@/components/3d/ForwardWarp";
import RevealText from "@/components/effects/RevealText";
import Magnetic from "@/components/effects/Magnetic";
import AuthModal from "@/components/effects/AuthModal";
import { useAuth } from "@/hooks/use-auth";

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const { user, isAuthenticated } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.message) {
      return;
    }

    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsSubmitted(true);
        setTimeout(() => {
          confirmationRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      } else {
        console.error('Failed to submit form');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section id="contact" className="py-32 px-4 md:px-12 bg-secondary text-white relative overflow-hidden">
        <LiquidBackground />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <AnimatePresence mode="wait">
            {!isSubmitted ? (
              <motion.div
                key="form"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, y: -50 }}
                transition={{ duration: 0.5 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-24"
              >
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <RevealText text="GET IN TOUCH" className="text-4xl md:text-7xl font-display font-bold mb-8" />
                  <p className="text-xl text-muted-foreground mb-12 max-w-md">
                    Ready to reserve your dream car? Our concierge team is available 24/7 to assist with your booking.
                  </p>

                  <div className="space-y-8 font-mono">
                    <div className="flex items-center gap-6 group cursor-hover">
                      <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:border-primary group-hover:text-primary transition-colors bg-black/40 backdrop-blur-sm">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Call Us</div>
                        <div className="text-xl">+1 (888) 555-0123</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 group cursor-hover">
                      <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:border-primary group-hover:text-primary transition-colors bg-black/40 backdrop-blur-sm">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Email Us</div>
                        <div className="text-xl">concierge@lusion.cars</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 group cursor-hover">
                      <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:border-primary group-hover:text-primary transition-colors bg-black/40 backdrop-blur-sm">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Headquarters</div>
                        <div className="text-xl">123 Luxury Lane, Beverly Hills, CA</div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="bg-black/40 p-8 md:p-12 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl"
                >
                  <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-2">
                      <label className="text-sm font-mono tracking-widest uppercase text-muted-foreground">Full Name</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-white placeholder:text-white/20"
                        placeholder="John Doe"
                        required
                        data-testid="input-name"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-mono tracking-widest uppercase text-muted-foreground">Email Address</label>
                      <input 
                        type="email" 
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-white placeholder:text-white/20"
                        placeholder="john@example.com"
                        required
                        data-testid="input-email"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-mono tracking-widest uppercase text-muted-foreground">Message</label>
                      <textarea 
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-white placeholder:text-white/20 min-h-[150px]"
                        placeholder="I'm interested in the Porsche 911..."
                        required
                        data-testid="input-message"
                      />
                    </div>

                    <Magnetic className="w-full">
                      <button 
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-white text-black font-bold py-4 rounded-lg hover:bg-primary hover:text-white transition-all duration-300 cursor-hover shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(124,58,237,0.5)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        data-testid="button-submit"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                            SENDING...
                          </>
                        ) : (
                          "SEND MESSAGE"
                        )}
                      </button>
                    </Magnetic>
                  </form>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="text-center py-16"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="w-24 h-24 rounded-full bg-primary/20 border border-primary flex items-center justify-center mx-auto mb-8"
                >
                  <Check className="w-12 h-12 text-primary" />
                </motion.div>
                <h3 className="text-4xl md:text-6xl font-display font-bold mb-4">MESSAGE SENT</h3>
                <p className="text-xl text-muted-foreground max-w-md mx-auto mb-8">
                  Thank you, {formData.name}. Our concierge team will reach out to you shortly.
                </p>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center justify-center gap-2 text-primary font-mono tracking-widest animate-pulse"
                >
                  <span>SCROLL TO CONTINUE</span>
                  <ArrowDown className="w-4 h-4" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <AnimatePresence>
        {isSubmitted && (
          <motion.section
            ref={confirmationRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="h-screen bg-black relative flex items-center justify-center overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-b from-secondary to-transparent z-10 pointer-events-none" />
            
            <div className="absolute inset-0 z-0">
              <ForwardWarp />
            </div>

            <div className="relative z-10 text-center px-4">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="text-5xl md:text-8xl font-display font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50 tracking-tighter">
                  YOUR JOURNEY
                </h2>
                <h2 className="text-5xl md:text-8xl font-display font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-b from-primary to-primary/50 tracking-tighter">
                  BEGINS NOW
                </h2>
                <p className="text-xl md:text-2xl text-white/60 max-w-2xl mx-auto font-light">
                  Get ready to experience automotive excellence like never before. We'll be in touch within 24 hours.
                </p>
              </motion.div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none" />
          </motion.section>
        )}
      </AnimatePresence>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        message="Please sign in to send a reservation request"
      />
    </>
  );
}
