import { useRef } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import Magnetic from "@/components/Magnetic";

export default function FooterReveal() {
  const container = useRef(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "end end"]
  });

  return (
    <div 
      ref={container} 
      className="relative h-[800px]" 
      style={{ clipPath: "polygon(0% 0, 100% 0%, 100% 100%, 0 100%)" }}
    >
      <div className="relative h-[calc(100vh+800px)] -top-[100vh]">
        <div className="sticky top-[calc(100vh-800px)] h-[800px]">
          <div className="bg-black w-full h-full flex flex-col justify-between p-12 md:p-24 border-t border-white/10">
            <div className="flex flex-col md:flex-row justify-between gap-12">
              <div className="space-y-8">
                <h2 className="text-6xl md:text-9xl font-display font-bold text-white uppercase leading-[0.8]">
                  Lusion<br /><span className="text-primary">.Cars</span>
                </h2>
                <p className="text-xl text-muted-foreground max-w-md">
                  Redefining the art of motion. The world's most exclusive car rental service.
                </p>
              </div>
              
              <div className="flex flex-col gap-4 text-xl font-mono uppercase tracking-widest text-right">
                <Magnetic>
                  <a href="#" className="hover:text-primary transition-colors">Instagram</a>
                </Magnetic>
                <Magnetic>
                  <a href="#" className="hover:text-primary transition-colors">Twitter</a>
                </Magnetic>
                <Magnetic>
                  <a href="#" className="hover:text-primary transition-colors">LinkedIn</a>
                </Magnetic>
                <Magnetic>
                  <a href="#" className="hover:text-primary transition-colors">Awwwards</a>
                </Magnetic>
              </div>
            </div>

            <div className="flex justify-between items-end text-sm text-muted-foreground font-mono uppercase tracking-widest">
              <div>
                © 2024 Lusion Cars.<br />All Rights Reserved.
              </div>
              <div className="text-right">
                Designed & Developed<br />by Replit Agent
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
