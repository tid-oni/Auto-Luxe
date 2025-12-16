import { motion } from "framer-motion";
import { Mail, MapPin, Phone } from "lucide-react";
import LiquidBackground from "@/components/3d/LiquidBackground";
import RevealText from "@/components/RevealText";
import Magnetic from "@/components/Magnetic";

export default function Contact() {
  return (
    <section id="contact" className="py-32 px-4 md:px-12 bg-secondary text-white relative overflow-hidden">
      <LiquidBackground />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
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
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-2">
                <label className="text-sm font-mono tracking-widest uppercase text-muted-foreground">Full Name</label>
                <input 
                  type="text" 
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-white placeholder:text-white/20"
                  placeholder="John Doe"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-mono tracking-widest uppercase text-muted-foreground">Email Address</label>
                <input 
                  type="email" 
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-white placeholder:text-white/20"
                  placeholder="john@example.com"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-mono tracking-widest uppercase text-muted-foreground">Message</label>
                <textarea 
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-white placeholder:text-white/20 min-h-[150px]"
                  placeholder="I'm interested in the Porsche 911..."
                />
              </div>

              <Magnetic className="w-full">
                <button className="w-full bg-white text-black font-bold py-4 rounded-lg hover:bg-primary hover:text-white transition-all duration-300 cursor-hover shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(124,58,237,0.5)]">
                  SEND MESSAGE
                </button>
              </Magnetic>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
