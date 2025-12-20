import { motion } from "framer-motion";
import porscheImg from "@assets/generated_images/white_porsche_911_gt3_side_profile_dark_background.png";
import ferrariImg from "@assets/generated_images/red_ferrari_f8_tributo_side_profile_dark_background.png";
import mercedesImg from "@assets/generated_images/silver_mercedes_amg_gt_side_profile_dark_background.png";
import audiImg from "@assets/generated_images/black_audi_r8_side_profile_dark_background.png";
import mclarenImg from "@assets/generated_images/blue_mclaren_720s_side_profile_dark_background.png";
import lamboImg from "@assets/generated_images/orange_lamborghini_huracan_side_profile_dark_background.png";
import RevealText from "@/components/RevealText";
import ParallaxCard from "@/components/ParallaxCard";
import Magnetic from "@/components/Magnetic";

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
  return (
    <section id="fleet" className="py-32 px-4 md:px-12 bg-background relative z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black z-0" />
      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-24 flex items-end justify-between"
        >
          <div>
            <RevealText text="THE FLEET" className="text-4xl md:text-7xl font-display font-bold mb-4" />
            <p className="text-muted-foreground max-w-md">
              Meticulously maintained. Delivered to your door. The finest engineering on the planet, at your fingertips.
            </p>
          </div>
          <Magnetic>
            <button className="hidden md:block px-8 py-4 border border-white/10 hover:bg-white hover:text-black transition-all duration-300 rounded-full font-medium tracking-wide cursor-hover">
              VIEW ALL MODELS
            </button>
          </Magnetic>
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
              <ParallaxCard className="flex-1 w-full" intensity={15}>
                <div className="relative group cursor-hover">
                  <div className={`absolute inset-0 border border-t-0 border-l-0 ${car.accent} translate-x-4 translate-y-4 transition-transform group-hover:translate-x-2 group-hover:translate-y-2`} />
                  <div className="relative overflow-hidden aspect-[16/9] bg-secondary/20">
                    <motion.img
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.6 }}
                      src={car.image}
                      alt={car.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </ParallaxCard>

              <div className="flex-1 space-y-8">
                <RevealText text={car.name} className="text-3xl md:text-5xl font-display font-bold" />
                <div className="flex gap-8 text-sm font-mono text-muted-foreground">
                  {car.specs.map((spec) => (
                    <span key={spec} className="border-b border-primary/30 pb-1">{spec}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-8">
                  <span className="text-2xl font-light">{car.price}</span>
                  <Magnetic>
                    <button 
                      onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                      className="px-6 py-2 bg-primary text-white rounded-none hover:bg-primary/80 transition-colors cursor-hover"
                    >
                      RESERVE
                    </button>
                  </Magnetic>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
