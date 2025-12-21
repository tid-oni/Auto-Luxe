import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import porscheImg from "@assets/generated_images/white_porsche_911_gt3_side_profile_dark_background.png";
import ferrariImg from "@assets/generated_images/red_ferrari_f8_tributo_side_profile_dark_background.png";
import mercedesImg from "@assets/generated_images/silver_mercedes_amg_gt_side_profile_dark_background.png";
import audiImg from "@assets/generated_images/black_audi_r8_side_profile_dark_background.png";
import mclarenImg from "@assets/generated_images/blue_mclaren_720s_side_profile_dark_background.png";
import lamboImg from "@assets/generated_images/orange_lamborghini_huracan_side_profile_dark_background.png";
import RevealText from "@/components/effects/RevealText";
import ParallaxCard from "@/components/effects/ParallaxCard";
import Magnetic from "@/components/effects/Magnetic";
import DigitalTunnel from "@/components/3d/DigitalTunnel";
import ReservationModal from "@/components/effects/ReservationModal";
import AuthModal from "@/components/effects/AuthModal";
import SpecCard3D from "@/components/effects/SpecCard3D";
import type { Car } from "@shared/schema";
import { useLanguage } from "@/i18n/LanguageContext";

const defaultCars = [
  {
    id: "1",
    name: "PORSCHE 911 GT3",
    brand: "Porsche",
    model: "911 GT3",
    pricePerDay: 1200,
    acceleration: "3.2s",
    horsepower: 502,
    topSpeed: 318,
    imageUrl: porscheImg,
    accent: "border-white/20",
  },
  {
    id: "2",
    name: "FERRARI F8 TRIBUTO",
    brand: "Ferrari",
    model: "F8 Tributo",
    pricePerDay: 1800,
    acceleration: "2.9s",
    horsepower: 710,
    topSpeed: 340,
    imageUrl: ferrariImg,
    accent: "border-red-500/20",
  },
  {
    id: "3",
    name: "MERCEDES AMG GT",
    brand: "Mercedes",
    model: "AMG GT",
    pricePerDay: 900,
    acceleration: "3.7s",
    horsepower: 523,
    topSpeed: 312,
    imageUrl: mercedesImg,
    accent: "border-blue-500/20",
  },
  {
    id: "4",
    name: "AUDI R8 V10",
    brand: "Audi",
    model: "R8 V10",
    pricePerDay: 1100,
    acceleration: "3.1s",
    horsepower: 602,
    topSpeed: 331,
    imageUrl: audiImg,
    accent: "border-gray-500/20",
  },
  {
    id: "5",
    name: "MCLAREN 720S",
    brand: "McLaren",
    model: "720S",
    pricePerDay: 2100,
    acceleration: "2.8s",
    horsepower: 710,
    topSpeed: 341,
    imageUrl: mclarenImg,
    accent: "border-cyan-500/20",
  },
  {
    id: "6",
    name: "LAMBORGHINI HURACAN",
    brand: "Lamborghini",
    model: "Huracan",
    pricePerDay: 1500,
    acceleration: "2.9s",
    horsepower: 630,
    topSpeed: 325,
    imageUrl: lamboImg,
    accent: "border-orange-500/20",
  },
];

const accentColors: Record<string, string> = {
  Porsche: "border-white/20",
  Ferrari: "border-red-500/20",
  Mercedes: "border-blue-500/20",
  Audi: "border-gray-500/20",
  McLaren: "border-cyan-500/20",
  Lamborghini: "border-orange-500/20",
};

export default function CarShowcase() {
  const { t } = useLanguage();
  const [cars, setCars] = useState<any[]>(defaultCars);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [showReservation, setShowReservation] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  
  useEffect(() => {
    const fetchCars = async () => {
      try {
        const res = await fetch("/api/cars");
        const data: Car[] = await res.json();
        if (data.length > 0) {
          const mapped = data.map((car) => ({
            ...car,
            name: car.name || `${car.brand} ${car.model}`,
            accent: accentColors[car.brand] || "border-white/20",
          }));
          setCars(mapped);
        }
      } catch {
        // Use default cars on error
      }
    };
    fetchCars();
  }, []);

  const handleReserveClick = (car: any) => {
    setSelectedCar(car);
    setShowReservation(true);
  };
  return (
    <section id="fleet" className="py-32 px-4 md:px-12 bg-background relative z-10 overflow-hidden">
      <DigitalTunnel />
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-24 flex items-end justify-between"
        >
          <div>
            <RevealText text={t.fleet.title} className="text-4xl md:text-7xl font-display font-bold mb-4" />
            <p className="text-muted-foreground max-w-md">
              {t.fleet.subtitle}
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
                <div className="relative group cursor-hover" data-car-hover>
                  <div className={`absolute inset-0 border border-t-0 border-l-0 ${car.accent} translate-x-4 translate-y-4 transition-transform group-hover:translate-x-2 group-hover:translate-y-2`} />
                  <div className="relative overflow-hidden aspect-[16/9] bg-secondary/20">
                    <motion.img
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.6 }}
                      src={car.imageUrl}
                      alt={car.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </ParallaxCard>

              <div className="flex-1 space-y-8">
                <RevealText text={car.name} className="text-3xl md:text-5xl font-display font-bold" />
                <div className="grid grid-cols-3 gap-4">
                  <SpecCard3D 
                    label="0-60 MPH" 
                    value={car.acceleration} 
                    icon="🏎️" 
                    delay={0}
                  />
                  <SpecCard3D 
                    label="HORSEPOWER" 
                    value={`${car.horsepower}`} 
                    icon="⚡" 
                    delay={0.1}
                  />
                  <SpecCard3D 
                    label="TOP SPEED" 
                    value={`${car.topSpeed}`} 
                    icon="🔥" 
                    delay={0.2}
                  />
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-8">
                  <span className="text-2xl font-light">${car.pricePerDay?.toLocaleString()}{t.fleet.perDay}</span>
                  <Magnetic>
                    <button 
                      onClick={() => handleReserveClick(car)}
                      data-testid={`button-reserve-${car.id}`}
                      className="px-6 py-2 bg-primary text-white rounded-none hover:bg-primary/80 transition-colors cursor-hover"
                    >
                      {t.fleet.reserve}
                    </button>
                  </Magnetic>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <ReservationModal
        isOpen={showReservation}
        car={selectedCar}
        onClose={() => {
          setShowReservation(false);
          setSelectedCar(null);
        }}
        onOpenAuth={() => {
          setShowReservation(false);
          setShowAuth(true);
        }}
      />

      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
      />
    </section>
  );
}
