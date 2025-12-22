import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/i18n/LanguageContext";
import Magnetic from "@/components/effects/Magnetic";
import RevealText from "@/components/effects/RevealText";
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
  const [cars, setCars] = useState<any[]>(defaultCars);
  const [selectedCars, setSelectedCars] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const res = await fetch("/api/cars");
        const data: Car[] = await res.json();
        if (data.length > 0) {
          const mapped = data.map((car) => ({
            ...car,
            name: car.name || `${car.brand} ${car.model}`,
          }));
          setCars(mapped);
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
      const val = car[key];
      if (typeof val === 'string' && val.includes('s')) {
        return parseFloat(val);
      }
      return val;
    });
    
    if (type === 'highest') {
      return Math.max(...values.filter(v => typeof v === 'number'));
    } else {
      return Math.min(...values.filter(v => typeof v === 'number'));
    }
  };

  return (
    <section id="compare" className="py-32 px-4 md:px-12 bg-background relative">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <RevealText 
            text={language === "fr" ? "COMPARER LES VOITURES" : "COMPARE CARS"} 
            className="text-4xl md:text-6xl font-display font-bold mb-4" 
          />
          <p className="text-muted-foreground max-w-md mx-auto">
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
                className="px-8 py-4 bg-white text-black rounded-full font-bold tracking-wide hover:bg-white/90 transition-colors cursor-hover"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                data-testid="button-open-comparison"
              >
                {language === "fr" ? "OUVRIR L'OUTIL DE COMPARAISON" : "OPEN COMPARISON TOOL"}
              </motion.button>
            </Magnetic>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-8">
              <h3 className="text-lg font-bold mb-4">
                {language === "fr" ? `Sélectionnez les voitures (${selectedCars.length}/3)` : `Select cars (${selectedCars.length}/3)`}
              </h3>
              <div className="flex flex-wrap gap-3">
                {cars.map((car) => (
                  <motion.button
                    key={car.id}
                    onClick={() => toggleCarSelection(car.id)}
                    className={`px-4 py-2 rounded-full border transition-all cursor-hover ${
                      selectedCars.includes(car.id)
                        ? "border-primary bg-primary/20 text-white"
                        : "border-white/20 hover:border-white/40"
                    } ${selectedCars.length >= 3 && !selectedCars.includes(car.id) ? "opacity-50 cursor-not-allowed" : ""}`}
                    whileHover={{ scale: selectedCars.length < 3 || selectedCars.includes(car.id) ? 1.05 : 1 }}
                    whileTap={{ scale: 0.95 }}
                    data-testid={`select-car-${car.id}`}
                  >
                    {car.name}
                  </motion.button>
                ))}
              </div>
            </div>

            <AnimatePresence>
              {selectedCarData.length >= 2 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden"
                >
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="p-4 text-left text-sm text-muted-foreground font-normal">
                            {language === "fr" ? "Spécifications" : "Specifications"}
                          </th>
                          {selectedCarData.map((car) => (
                            <th key={car.id} className="p-4 text-center">
                              <div className="relative">
                                <img 
                                  src={car.imageUrl} 
                                  alt={car.name}
                                  className="w-full h-24 object-contain mb-2"
                                />
                                <span className="font-bold text-sm">{car.name}</span>
                                <button
                                  onClick={() => toggleCarSelection(car.id)}
                                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500/80 rounded-full text-xs hover:bg-red-500 transition-colors"
                                  data-testid={`remove-car-${car.id}`}
                                >
                                  ×
                                </button>
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {specs.map((spec) => {
                          const bestValue = getBestValue(spec.key, spec.highlight);
                          
                          return (
                            <tr key={spec.key} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="p-4 text-sm text-muted-foreground">
                                {language === "fr" ? spec.labelFr : spec.label}
                              </td>
                              {selectedCarData.map((car) => {
                                const value = car[spec.key];
                                const numValue = typeof value === 'string' && value.includes('s') 
                                  ? parseFloat(value) 
                                  : value;
                                const isBest = spec.highlight && numValue === bestValue;
                                
                                return (
                                  <td 
                                    key={car.id} 
                                    className={`p-4 text-center font-bold ${isBest ? "text-green-400" : ""}`}
                                  >
                                    <span className="relative">
                                      {spec.format(value)}
                                      {isBest && (
                                        <motion.span
                                          initial={{ scale: 0 }}
                                          animate={{ scale: 1 }}
                                          className="absolute -top-1 -right-4 text-xs"
                                        >
                                          ✓
                                        </motion.span>
                                      )}
                                    </span>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="p-4 border-t border-white/10 flex justify-center gap-4">
                    {selectedCarData.map((car) => (
                      <Magnetic key={car.id}>
                        <button
                          onClick={() => document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' })}
                          className="px-4 py-2 bg-primary text-white rounded-full text-sm font-bold hover:bg-primary/80 transition-colors cursor-hover"
                          data-testid={`reserve-${car.id}`}
                        >
                          {language === "fr" ? `Réserver ${car.brand}` : `Reserve ${car.brand}`}
                        </button>
                      </Magnetic>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {selectedCarData.length < 2 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 text-muted-foreground"
              >
                <span className="text-4xl mb-4 block">🚗</span>
                {language === "fr" 
                  ? "Sélectionnez au moins 2 voitures pour les comparer"
                  : "Select at least 2 cars to compare"}
              </motion.div>
            )}

            <div className="text-center mt-8">
              <button
                onClick={() => { setIsOpen(false); setSelectedCars([]); }}
                className="text-muted-foreground hover:text-white transition-colors cursor-hover"
                data-testid="button-close-comparison"
              >
                {language === "fr" ? "Fermer l'outil" : "Close tool"}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
