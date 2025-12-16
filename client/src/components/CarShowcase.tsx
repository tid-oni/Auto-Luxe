import { motion } from "framer-motion";
import porscheImg from "@assets/generated_images/white_porsche_911_gt3_side_profile_dark_background.png";
import ferrariImg from "@assets/generated_images/red_ferrari_f8_tributo_side_profile_dark_background.png";
import mercedesImg from "@assets/generated_images/silver_mercedes_amg_gt_side_profile_dark_background.png";
import audiImg from "@assets/generated_images/black_audi_r8_side_profile_dark_background.png";
import mclarenImg from "@assets/generated_images/blue_mclaren_720s_side_profile_dark_background.png";
import lamboImg from "@assets/generated_images/orange_lamborghini_huracan_side_profile_dark_background.png";
import { TextPlane } from "@/components/3d/LiquidText";
import { CarPlane } from "@/components/3d/CarImage";
import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";
import { useRef } from "react";

const cars = [
  {
    id: 1,
    name: "PORSCHE 911 GT3",
    price: "$1,200/day",
    specs: ["3.2s 0-60", "502 HP", "318 KM/H"],
    image: porscheImg,
    accent: "border-white/20",
  },
  {
    id: 2,
    name: "FERRARI F8 TRIBUTO",
    price: "$1,800/day",
    specs: ["2.9s 0-60", "710 HP", "340 KM/H"],
    image: ferrariImg,
    accent: "border-red-500/20",
  },
  {
    id: 3,
    name: "MERCEDES AMG GT",
    price: "$900/day",
    specs: ["3.7s 0-60", "523 HP", "312 KM/H"],
    image: mercedesImg,
    accent: "border-blue-500/20",
  },
  {
    id: 4,
    name: "AUDI R8 V10",
    price: "$1,100/day",
    specs: ["3.1s 0-60", "602 HP", "331 KM/H"],
    image: audiImg,
    accent: "border-gray-500/20",
  },
  {
    id: 5,
    name: "MCLAREN 720S",
    price: "$2,100/day",
    specs: ["2.8s 0-60", "710 HP", "341 KM/H"],
    image: mclarenImg,
    accent: "border-cyan-500/20",
  },
  {
    id: 6,
    name: "LAMBORGHINI HURACAN",
    price: "$1,500/day",
    specs: ["2.9s 0-60", "630 HP", "325 KM/H"],
    image: lamboImg,
    accent: "border-orange-500/20",
  },
];

export default function CarShowcase() {
  const containerRef = useRef(null);

  return (
    <section ref={containerRef} id="fleet" className="py-32 px-4 md:px-12 bg-background relative z-10">
      
      {/* Shared Canvas for all Views */}
      <Canvas
        className="!fixed inset-0 pointer-events-none"
        eventSource={document.getElementById("root")!}
        style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          pointerEvents: 'none',
          zIndex: 50 
        }}
        dpr={[1, 1.5]}
        gl={{ preserveDrawingBuffer: true }}
      >
        <View.Port />
      </Canvas>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-24 flex items-end justify-between"
        >
          <div>
            <div className="h-32 md:h-40 w-full mb-4 -ml-4 md:-ml-8">
               <View className="w-full h-full">
                  <TextPlane text="CHOOSE YOUR BEAST" />
               </View>
            </div>
            <p className="text-muted-foreground max-w-md">
              Meticulously maintained. Delivered to your door. The finest engineering on the planet, at your fingertips.
            </p>
          </div>
          <button className="hidden md:block px-8 py-4 border border-white/10 hover:bg-white hover:text-black transition-all duration-300 rounded-full font-medium tracking-wide cursor-hover">
            VIEW ALL MODELS
          </button>
        </motion.div>

        <div className="space-y-32">
          {cars.map((car, index) => (
            <motion.div
              key={car.id}
              initial={{ opacity: 0, y: 100 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className={`flex flex-col md:flex-row items-center gap-12 ${
                index % 2 === 1 ? "md:flex-row-reverse" : ""
              }`}
            >
              <div className="flex-1 w-full relative group cursor-hover h-[300px] md:h-[400px]">
                <div className={`absolute inset-0 border border-t-0 border-l-0 ${car.accent} translate-x-4 translate-y-4 transition-transform group-hover:translate-x-2 group-hover:translate-y-2 z-0`} />
                <div className="relative w-full h-full bg-secondary/20 z-10 overflow-hidden">
                   <View className="w-full h-full">
                      <CarPlane src={car.image} />
                   </View>
                </div>
              </div>

              <div className="flex-1 space-y-8">
                <h3 className="text-3xl md:text-5xl font-display font-bold">{car.name}</h3>
                <div className="flex gap-8 text-sm font-mono text-muted-foreground">
                  {car.specs.map((spec) => (
                    <span key={spec} className="border-b border-primary/30 pb-1">{spec}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-8">
                  <span className="text-2xl font-light">{car.price}</span>
                  <button 
                    onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                    className="px-6 py-2 bg-primary text-white rounded-none hover:bg-primary/80 transition-colors cursor-hover"
                  >
                    RESERVE
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
