import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/i18n/LanguageContext";
import Magnetic from "@/components/effects/Magnetic";
import FloatingShapes from "@/components/3d/FloatingShapes";
import type { Car } from "@shared/schema";

import porscheImg from "@assets/generated_images/white_porsche_911_gt3_side_profile_dark_background.png";
import ferrariImg from "@assets/generated_images/red_ferrari_f8_tributo_side_profile_dark_background.png";
import mercedesImg from "@assets/generated_images/silver_mercedes_amg_gt_side_profile_dark_background.png";
import audiImg from "@assets/generated_images/black_audi_r8_side_profile_dark_background.png";
import mclarenImg from "@assets/generated_images/blue_mclaren_720s_side_profile_dark_background.png";
import lamboImg from "@assets/generated_images/orange_lamborghini_huracan_side_profile_dark_background.png";

const defaultCars = [
  { id: "1", name: "PORSCHE 911 GT3", brand: "Porsche", pricePerDay: 1200, horsepower: 502, acceleration: "3.2s", topSpeed: 318, transmission: "Manual", imageUrl: porscheImg },
  { id: "2", name: "FERRARI F8 TRIBUTO", brand: "Ferrari", pricePerDay: 1800, horsepower: 710, acceleration: "2.9s", topSpeed: 340, transmission: "Automatic", imageUrl: ferrariImg },
  { id: "3", name: "MERCEDES AMG GT", brand: "Mercedes", pricePerDay: 900, horsepower: 523, acceleration: "3.7s", topSpeed: 312, transmission: "Automatic", imageUrl: mercedesImg },
  { id: "4", name: "AUDI R8 V10", brand: "Audi", pricePerDay: 1100, horsepower: 602, acceleration: "3.1s", topSpeed: 331, transmission: "Automatic", imageUrl: audiImg },
  { id: "5", name: "MCLAREN 720S", brand: "McLaren", pricePerDay: 2100, horsepower: 710, acceleration: "2.8s", topSpeed: 341, transmission: "Automatic", imageUrl: mclarenImg },
  { id: "6", name: "LAMBORGHINI HURACAN", brand: "Lamborghini", pricePerDay: 1500, horsepower: 630, acceleration: "2.9s", topSpeed: 325, transmission: "Automatic", imageUrl: lamboImg },
];

const specs = [
  { key: "pricePerDay", label: "Price/Day", labelFr: "Prix/Jour", format: (v: number) => `$${v.toLocaleString()}`, highlight: "lowest" },
  { key: "horsepower", label: "Horsepower", labelFr: "Puissance", format: (v: number) => `${v} HP`, highlight: "highest" },
  { key: "acceleration", label: "0-60 MPH", labelFr: "0-100 km/h", format: (v: string) => v, highlight: "lowest" },
  { key: "topSpeed", label: "Top Speed", labelFr: "Vitesse Max", format: (v: number) => `${v} km/h`, highlight: "highest" },
  { key: "transmission", label: "Transmission", labelFr: "Transmission", format: (v: string) => v, highlight: null },
];

export default function CarComparison() {
  const { language } = useLanguage();
  const [cars, setCars] = useState<typeof defaultCars>(defaultCars);
  const [selectedCars, setSelectedCars] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const res = await fetch("/api/cars");
        const data: Car[] = await res.json();
        if (data.length > 0) {
          const mapped = data.map((car) => ({
            ...car,
            id: String(car.id),
            name: car.name || `${car.brand} ${car.model}`,
            pricePerDay: car.pricePerDay || 1000,
            horsepower: car.horsepower || 500,
            acceleration: car.acceleration || "3.5s",
            topSpeed: car.topSpeed || 300,
            transmission: car.transmission || "Automatic",
            imageUrl: car.imageUrl || porscheImg,
          }));
          setCars(mapped as typeof defaultCars);
        }
      } catch {}
    };
    fetchCars();
  }, []);

  const toggleCarSelection = (carId: string) => {
    if (selectedCars.includes(carId)) {
      setSelectedCars(selectedCars.filter(id => id !== carId));
    } else if (selectedCars.length < 3) {
      setSelectedCars([...selectedCars, carId]);
    }
  };

  const selectedCarData = selectedCars.map(id => cars.find(c => c.id === id)).filter((c): c is typeof cars[0] => Boolean(c));

  const getBestValue = (key: string, type: string | null) => {
    if (!type || selectedCarData.length < 2) return null;
    
    const values = selectedCarData.map(car => {
      const val = car[key as keyof typeof car];
      if (typeof val === 'string' && val.includes('s')) {
        return parseFloat(val);
      }
      return val;
    });
    
    if (type === 'highest') {
      return Math.max(...values.filter((v): v is number => typeof v === 'number'));
    } else {
      return Math.min(...values.filter((v): v is number => typeof v === 'number'));
    }
  };

  return (
    <section ref={sectionRef} id="compare" className="py-32 px-4 md:px-12 bg-black relative overflow-hidden">
      <FloatingShapes />
      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-blue-900/5 to-transparent pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />
      
      <motion.div style={{ y, opacity }} className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-16"
        >
          <motion.p 
            className="text-xs tracking-[0.3em] text-blue-400/80 uppercase mb-4 font-mono"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            {language === "fr" ? "Analyse Détaillée" : "Detailed Analysis"}
          </motion.p>
          <h2 className="text-5xl md:text-7xl font-display font-bold mb-6 bg-gradient-to-r from-white via-white to-white/50 bg-clip-text text-transparent">
            {language === "fr" ? "COMPAREZ" : "COMPARE"}
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              {language === "fr" ? "LES MACHINES" : "THE MACHINES"}
            </span>
          </h2>
          <p className="text-white/40 max-w-lg mx-auto text-lg">
            {language === "fr" 
              ? "Sélectionnez jusqu'à 3 voitures pour les comparer côte à côte."
              : "Select up to 3 cars to compare them side by side."}
          </p>
        </motion.div>

        {!isOpen ? (
          <div className="text-center">
            <Magnetic>
              <motion.button
                onClick={() => setIsOpen(true)}
                className="group relative px-12 py-5 overflow-hidden cursor-hover"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                data-testid="button-open-comparison"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full" />
                <div className="absolute inset-[1px] bg-black rounded-full" />
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative z-10 font-bold tracking-wider text-white">
                  {language === "fr" ? "OUVRIR L'OUTIL" : "OPEN COMPARISON TOOL"}
                </span>
                <motion.div 
                  className="absolute inset-0 rounded-full border border-blue-500/50"
                  animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </motion.button>
            </Magnetic>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-10">
              <h3 className="text-lg font-bold mb-6 text-white/80 font-mono tracking-wider">
                {language === "fr" ? `SÉLECTIONNEZ (${selectedCars.length}/3)` : `SELECT CARS (${selectedCars.length}/3)`}
              </h3>
              <div className="flex flex-wrap gap-3">
                {cars.map((car, index) => (
                  <motion.button
                    key={car.id}
                    onClick={() => toggleCarSelection(car.id)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`group relative px-5 py-3 rounded-full cursor-hover overflow-hidden ${
                      selectedCars.length >= 3 && !selectedCars.includes(car.id) ? "opacity-40 cursor-not-allowed" : ""
                    }`}
                    whileHover={{ scale: selectedCars.length < 3 || selectedCars.includes(car.id) ? 1.05 : 1 }}
                    whileTap={{ scale: 0.95 }}
                    data-testid={`select-car-${car.id}`}
                  >
                    <div className={`absolute inset-0 transition-all ${
                      selectedCars.includes(car.id)
                        ? "bg-gradient-to-r from-blue-600 to-purple-600"
                        : "bg-white/5 group-hover:bg-white/10"
                    }`} />
                    <div className={`absolute inset-0 border rounded-full transition-colors ${
                      selectedCars.includes(car.id)
                        ? "border-transparent"
                        : "border-white/20 group-hover:border-white/40"
                    }`} />
                    <span className="relative z-10 font-medium text-white text-sm">{car.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            <AnimatePresence>
              {selectedCarData.length >= 2 && (
                <motion.div
                  initial={{ opacity: 0, height: 0, scale: 0.95 }}
                  animate={{ opacity: 1, height: "auto", scale: 1 }}
                  exit={{ opacity: 0, height: 0, scale: 0.95 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="relative"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-transparent to-purple-500/10 rounded-3xl blur-xl" />
                  <div className="relative bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
                    
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[600px]">
                        <thead>
                          <tr className="border-b border-white/10">
                            <th className="p-6 text-left text-xs text-white/40 font-mono tracking-wider font-normal uppercase">
                              {language === "fr" ? "Spécifications" : "Specifications"}
                            </th>
                            {selectedCarData.map((car, i) => (
                              <th key={car.id} className="p-6 text-center">
                                <motion.div 
                                  className="relative"
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: i * 0.1 }}
                                >
                                  <div className="relative group">
                                    <img 
                                      src={car.imageUrl} 
                                      alt={car.name}
                                      className="w-full h-28 object-contain mb-3 group-hover:scale-105 transition-transform"
                                    />
                                    <motion.button
                                      onClick={() => toggleCarSelection(car.id)}
                                      className="absolute -top-2 -right-2 w-7 h-7 bg-red-500/80 hover:bg-red-500 rounded-full text-xs flex items-center justify-center transition-colors shadow-lg"
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      data-testid={`remove-car-${car.id}`}
                                    >
                                      ✕
                                    </motion.button>
                                  </div>
                                  <span className="font-bold text-sm text-white">{car.name}</span>
                                </motion.div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {specs.map((spec, specIndex) => {
                            const bestValue = getBestValue(spec.key, spec.highlight);
                            
                            return (
                              <motion.tr 
                                key={spec.key} 
                                className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: specIndex * 0.05 }}
                              >
                                <td className="p-6 text-sm text-white/40 font-mono uppercase tracking-wider">
                                  {language === "fr" ? spec.labelFr : spec.label}
                                </td>
                                {selectedCarData.map((car) => {
                                  const value = car[spec.key as keyof typeof car];
                                  const numValue = typeof value === 'string' && value.includes('s') 
                                    ? parseFloat(value) 
                                    : value;
                                  const isBest = spec.highlight && numValue === bestValue;
                                  
                                  return (
                                    <td 
                                      key={car.id} 
                                      className={`p-6 text-center font-bold text-lg ${isBest ? "text-green-400" : "text-white"}`}
                                    >
                                      <motion.span 
                                        className="relative inline-flex items-center gap-2"
                                        initial={{ scale: 0.8 }}
                                        animate={{ scale: 1 }}
                                      >
                                        {spec.format(value as never)}
                                        {isBest && (
                                          <motion.span
                                            initial={{ scale: 0, rotate: -180 }}
                                            animate={{ scale: 1, rotate: 0 }}
                                            transition={{ type: "spring", stiffness: 500 }}
                                            className="text-green-400 text-sm"
                                          >
                                            ★
                                          </motion.span>
                                        )}
                                      </motion.span>
                                    </td>
                                  );
                                })}
                              </motion.tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-6 border-t border-white/10 flex flex-wrap justify-center gap-4 bg-white/5">
                      {selectedCarData.map((car, i) => (
                        <motion.div
                          key={car.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1 }}
                        >
                          <Magnetic>
                            <button
                              onClick={() => document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' })}
                              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full text-sm font-bold hover:shadow-lg hover:shadow-blue-500/25 transition-shadow cursor-hover"
                              data-testid={`reserve-${car.id}`}
                            >
                              {language === "fr" ? `Réserver ${car.brand}` : `Reserve ${car.brand}`}
                            </button>
                          </Magnetic>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {selectedCarData.length < 2 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <motion.div 
                  className="text-6xl mb-6"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  🚗
                </motion.div>
                <p className="text-white/40 text-lg">
                  {language === "fr" 
                    ? "Sélectionnez au moins 2 voitures pour les comparer"
                    : "Select at least 2 cars to compare"}
                </p>
              </motion.div>
            )}

            <div className="text-center mt-10">
              <button
                onClick={() => { setIsOpen(false); setSelectedCars([]); }}
                className="text-white/40 hover:text-white transition-colors cursor-hover text-sm font-mono tracking-wider"
                data-testid="button-close-comparison"
              >
                {language === "fr" ? "← FERMER L'OUTIL" : "← CLOSE TOOL"}
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}
