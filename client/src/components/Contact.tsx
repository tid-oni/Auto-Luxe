import { motion } from "framer-motion";
import { Mail, MapPin, Phone } from "lucide-react";
import LiquidBackground from "./3d/LiquidBackground";
import RevealText from "@/components/RevealText";

export default function Contact() {
  return (
    <section id="contact" className="py-32 px-4 md:px-12 bg-black text-white relative overflow-hidden">
      {/* Liquid Background */}
      <LiquidBackground />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <RevealText 
              text="GET IN TOUCH" 
              className="text-4xl md:text-7xl font-display font-bold mb-8"
              char={true}
            />
            <p className="text-xl text-white/80 mb-12 max-w-md leading-relaxed">
              Ready to reserve your dream car? Our concierge team is available 24/7 to assist with your booking.
            </p>

            <div className="space-y-8 font-mono">
              <div className="flex items-center gap-6 group cursor-hover">
                <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center group-hover:border-white group-hover:bg-white group-hover:text-black transition-all duration-300">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm text-white/50 uppercase tracking-widest mb-1">Call Us</div>
                  <div className="text-xl group-hover:translate-x-2 transition-transform duration-300">+1 (888) 555-0123</div>
                </div>
              </div>

              <div className="flex items-center gap-6 group cursor-hover">
                <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center group-hover:border-white group-hover:bg-white group-hover:text-black transition-all duration-300">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm text-white/50 uppercase tracking-widest mb-1">Email Us</div>
                  <div className="text-xl group-hover:translate-x-2 transition-transform duration-300">concierge@lusion.cars</div>
                </div>
              </div>

              <div className="flex items-center gap-6 group cursor-hover">
                <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center group-hover:border-white group-hover:bg-white group-hover:text-black transition-all duration-300">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm text-white/50 uppercase tracking-widest mb-1">Headquarters</div>
                  <div className="text-xl group-hover:translate-x-2 transition-transform duration-300">123 Luxury Lane, Beverly Hills, CA</div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white/5 p-8 md:p-12 rounded-3xl border border-white/10 backdrop-blur-md shadow-2xl"
          >
            <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-2 group">
                <label className="text-sm font-mono tracking-widest uppercase text-white/50 group-focus-within:text-white transition-colors">Full Name</label>
                <input 
                  type="text" 
                  className="w-full bg-transparent border-b border-white/20 px-0 py-3 focus:outline-none focus:border-white transition-all text-white placeholder:text-white/20 text-lg"
                  placeholder="John Doe"
                />
              </div>
              
              <div className="space-y-2 group">
                <label className="text-sm font-mono tracking-widest uppercase text-white/50 group-focus-within:text-white transition-colors">Email Address</label>
                <input 
                  type="email" 
                  className="w-full bg-transparent border-b border-white/20 px-0 py-3 focus:outline-none focus:border-white transition-all text-white placeholder:text-white/20 text-lg"
                  placeholder="john@example.com"
                />
              </div>

              <div className="space-y-2 group">
                <label className="text-sm font-mono tracking-widest uppercase text-white/50 group-focus-within:text-white transition-colors">Message</label>
                <textarea 
                  className="w-full bg-transparent border-b border-white/20 px-0 py-3 focus:outline-none focus:border-white transition-all text-white placeholder:text-white/20 text-lg min-h-[100px] resize-none"
                  placeholder="I'm interested in the Porsche 911..."
                />
              </div>

              <button className="w-full bg-white text-black font-bold py-5 rounded-full hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 cursor-hover shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)]">
                SEND MESSAGE
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
