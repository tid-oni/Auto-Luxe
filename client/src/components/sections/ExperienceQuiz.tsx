import { useState, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/i18n/LanguageContext";
import Magnetic from "@/components/effects/Magnetic";
import FloatingShapes from "@/components/3d/FloatingShapes";

interface Question {
  id: string;
  question: string;
  questionFr: string;
  options: { label: string; labelFr: string; value: string; icon: string }[];
}

const questions: Question[] = [
  {
    id: "purpose",
    question: "What's your driving purpose?",
    questionFr: "Quel est votre but de conduite?",
    options: [
      { label: "Track Day", labelFr: "Journée Circuit", value: "track", icon: "🏁" },
      { label: "City Cruising", labelFr: "Balade en Ville", value: "city", icon: "🌆" },
      { label: "Road Trip", labelFr: "Road Trip", value: "roadtrip", icon: "🛣️" },
      { label: "Special Event", labelFr: "Événement Spécial", value: "event", icon: "✨" },
    ],
  },
  {
    id: "speed",
    question: "How important is raw speed?",
    questionFr: "L'importance de la vitesse pure?",
    options: [
      { label: "Maximum Power", labelFr: "Puissance Maximum", value: "max", icon: "⚡" },
      { label: "Fast but Comfortable", labelFr: "Rapide mais Confortable", value: "balanced", icon: "🚀" },
      { label: "Smooth & Refined", labelFr: "Doux & Raffiné", value: "refined", icon: "🎩" },
    ],
  },
  {
    id: "style",
    question: "What's your style preference?",
    questionFr: "Votre préférence de style?",
    options: [
      { label: "Aggressive & Bold", labelFr: "Agressif & Audacieux", value: "aggressive", icon: "🔥" },
      { label: "Classic & Elegant", labelFr: "Classique & Élégant", value: "classic", icon: "👔" },
      { label: "Modern & Sleek", labelFr: "Moderne & Élancé", value: "modern", icon: "💎" },
    ],
  },
  {
    id: "budget",
    question: "What's your daily budget?",
    questionFr: "Votre budget journalier?",
    options: [
      { label: "Under $1,200", labelFr: "Moins de 1 200$", value: "low", icon: "💵" },
      { label: "$1,200 - $1,800", labelFr: "1 200$ - 1 800$", value: "mid", icon: "💰" },
      { label: "$1,800+", labelFr: "1 800$+", value: "high", icon: "💎" },
    ],
  },
];

const carData = {
  "PORSCHE 911 GT3": { price: 1200, type: "sports" },
  "FERRARI F8 TRIBUTO": { price: 1800, type: "supercar" },
  "MERCEDES AMG GT": { price: 900, type: "luxury" },
  "AUDI R8 V10": { price: 1100, type: "sports" },
  "MCLAREN 720S": { price: 2100, type: "supercar" },
  "LAMBORGHINI HURACAN": { price: 1500, type: "supercar" },
};

const purposeScores: Record<string, Record<string, number>> = {
  track: { "MCLAREN 720S": 10, "FERRARI F8 TRIBUTO": 9, "LAMBORGHINI HURACAN": 8, "PORSCHE 911 GT3": 7, "AUDI R8 V10": 6, "MERCEDES AMG GT": 4 },
  city: { "MERCEDES AMG GT": 10, "AUDI R8 V10": 9, "PORSCHE 911 GT3": 8, "LAMBORGHINI HURACAN": 5, "FERRARI F8 TRIBUTO": 4, "MCLAREN 720S": 3 },
  roadtrip: { "PORSCHE 911 GT3": 10, "AUDI R8 V10": 9, "MERCEDES AMG GT": 8, "FERRARI F8 TRIBUTO": 6, "MCLAREN 720S": 5, "LAMBORGHINI HURACAN": 5 },
  event: { "LAMBORGHINI HURACAN": 10, "FERRARI F8 TRIBUTO": 10, "MCLAREN 720S": 9, "AUDI R8 V10": 7, "PORSCHE 911 GT3": 6, "MERCEDES AMG GT": 5 },
};

const speedScores: Record<string, Record<string, number>> = {
  max: { "MCLAREN 720S": 10, "FERRARI F8 TRIBUTO": 10, "LAMBORGHINI HURACAN": 9, "AUDI R8 V10": 7, "PORSCHE 911 GT3": 6, "MERCEDES AMG GT": 5 },
  balanced: { "PORSCHE 911 GT3": 10, "AUDI R8 V10": 9, "LAMBORGHINI HURACAN": 8, "FERRARI F8 TRIBUTO": 7, "MERCEDES AMG GT": 7, "MCLAREN 720S": 6 },
  refined: { "MERCEDES AMG GT": 10, "AUDI R8 V10": 9, "PORSCHE 911 GT3": 8, "FERRARI F8 TRIBUTO": 5, "LAMBORGHINI HURACAN": 4, "MCLAREN 720S": 4 },
};

const styleScores: Record<string, Record<string, number>> = {
  aggressive: { "LAMBORGHINI HURACAN": 10, "FERRARI F8 TRIBUTO": 9, "MCLAREN 720S": 9, "AUDI R8 V10": 6, "PORSCHE 911 GT3": 5, "MERCEDES AMG GT": 4 },
  classic: { "PORSCHE 911 GT3": 10, "MERCEDES AMG GT": 9, "FERRARI F8 TRIBUTO": 7, "AUDI R8 V10": 6, "LAMBORGHINI HURACAN": 4, "MCLAREN 720S": 3 },
  modern: { "MCLAREN 720S": 10, "AUDI R8 V10": 9, "LAMBORGHINI HURACAN": 8, "FERRARI F8 TRIBUTO": 7, "MERCEDES AMG GT": 6, "PORSCHE 911 GT3": 5 },
};

function filterByBudget(cars: string[], budget: string): string[] {
  const limits: Record<string, number> = { low: 1200, mid: 1800, high: 10000 };
  const maxPrice = limits[budget] || 10000;
  return cars.filter(car => (carData[car as keyof typeof carData]?.price || 0) <= maxPrice);
}

function getRecommendation(answers: Record<string, string>) {
  const { purpose, speed, style, budget } = answers;
  const allCars = Object.keys(carData);
  
  const scores = allCars.map(car => {
    let score = 0;
    score += purposeScores[purpose]?.[car] || 0;
    score += speedScores[speed]?.[car] || 0;
    score += styleScores[style]?.[car] || 0;
    return { car, score };
  });
  
  scores.sort((a, b) => b.score - a.score);
  const topCars = scores.slice(0, 4).map(s => s.car);
  const filtered = filterByBudget(topCars, budget);
  const result = filtered.length >= 2 ? filtered.slice(0, 2) : topCars.slice(0, 2);
  
  const messages: Record<string, { en: string; fr: string }> = {
    track: { en: "Built for the track! Maximum performance machines.", fr: "Faites pour la piste! Machines de performance maximale." },
    city: { en: "Perfect blend of comfort and style for city drives.", fr: "Mélange parfait de confort et style pour la ville." },
    roadtrip: { en: "Comfortable grand tourers for the open road.", fr: "Grandes routières confortables pour la route." },
    event: { en: "Make a statement at your special event!", fr: "Faites sensation à votre événement spécial!" },
  };
  
  return {
    cars: result,
    message: messages[purpose]?.en || "Here are our top recommendations for you.",
    messageFr: messages[purpose]?.fr || "Voici nos meilleures recommandations pour vous.",
  };
}

export default function ExperienceQuiz() {
  const { language } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  const handleAnswer = (questionId: string, value: string) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);
    
    if (currentStep < questions.length - 1) {
      setTimeout(() => setCurrentStep(currentStep + 1), 300);
    } else {
      setTimeout(() => setShowResult(true), 300);
    }
  };

  const resetQuiz = () => {
    setCurrentStep(0);
    setAnswers({});
    setShowResult(false);
  };

  const recommendation = getRecommendation(answers);

  return (
    <section ref={sectionRef} id="quiz" className="py-32 px-4 md:px-12 bg-black relative overflow-hidden">
      <FloatingShapes />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/5 to-transparent pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
      
      <motion.div style={{ y, opacity }} className="max-w-5xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <motion.p 
            className="text-xs tracking-[0.3em] text-purple-400/80 uppercase mb-4 font-mono"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            {language === "fr" ? "Expérience Personnalisée" : "Personalized Experience"}
          </motion.p>
          <h2 className="text-5xl md:text-7xl font-display font-bold mb-6 bg-gradient-to-r from-white via-white to-white/50 bg-clip-text text-transparent">
            {language === "fr" ? "TROUVEZ VOTRE" : "FIND YOUR"}
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              {language === "fr" ? "BÊTE PARFAITE" : "PERFECT BEAST"}
            </span>
          </h2>
          <p className="text-white/40 max-w-lg mx-auto text-lg">
            {language === "fr" 
              ? "Répondez à quelques questions et nous trouverons la voiture parfaite pour vous."
              : "Answer a few questions and we'll find the perfect car for you."}
          </p>
        </motion.div>

        {!isOpen ? (
          <Magnetic>
            <motion.button
              onClick={() => setIsOpen(true)}
              className="group relative px-12 py-5 overflow-hidden cursor-hover"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              data-testid="button-start-quiz"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full" />
              <div className="absolute inset-[1px] bg-black rounded-full" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="relative z-10 font-bold tracking-wider text-white">
                {language === "fr" ? "COMMENCER LE QUIZ" : "START THE QUIZ"}
              </span>
              <motion.div 
                className="absolute inset-0 rounded-full border border-purple-500/50"
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.button>
          </Magnetic>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-transparent to-blue-500/20 rounded-3xl blur-xl" />
            <div className="relative bg-black/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
              
              <AnimatePresence mode="wait">
                {!showResult ? (
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="mb-10">
                      <div className="flex justify-center gap-3 mb-8">
                        {questions.map((_, i) => (
                          <motion.div
                            key={i}
                            className={`h-1 rounded-full transition-all duration-500 ${
                              i <= currentStep ? "w-8 bg-gradient-to-r from-purple-500 to-blue-500" : "w-2 bg-white/20"
                            }`}
                            layoutId={`progress-${i}`}
                          />
                        ))}
                      </div>
                      <h3 className="text-3xl md:text-4xl font-display font-bold mb-3 text-white">
                        {language === "fr" ? questions[currentStep].questionFr : questions[currentStep].question}
                      </h3>
                      <p className="text-sm text-white/40 font-mono tracking-wider">
                        {language === "fr" ? `QUESTION ${currentStep + 1} / ${questions.length}` : `QUESTION ${currentStep + 1} / ${questions.length}`}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {questions[currentStep].options.map((option, index) => (
                        <motion.button
                          key={option.value}
                          onClick={() => handleAnswer(questions[currentStep].id, option.value)}
                          className={`group relative p-6 rounded-2xl cursor-hover text-left overflow-hidden ${
                            answers[questions[currentStep].id] === option.value
                              ? "ring-2 ring-purple-500"
                              : ""
                          }`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileHover={{ scale: 1.02, y: -4 }}
                          whileTap={{ scale: 0.98 }}
                          data-testid={`option-${option.value}`}
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/0 group-hover:from-purple-500/10 group-hover:to-blue-500/5 transition-colors" />
                          <div className="absolute inset-0 border border-white/10 group-hover:border-white/20 rounded-2xl transition-colors" />
                          <div className="relative z-10">
                            <span className="text-4xl mb-3 block transform group-hover:scale-110 transition-transform">{option.icon}</span>
                            <span className="font-bold text-white text-lg">{language === "fr" ? option.labelFr : option.label}</span>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="text-center py-8"
                  >
                    <motion.div 
                      className="text-7xl mb-8"
                      animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                      transition={{ duration: 0.5 }}
                    >
                      🏆
                    </motion.div>
                    <h3 className="text-3xl md:text-4xl font-display font-bold mb-4 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                      {language === "fr" ? "Votre Match Parfait!" : "Your Perfect Match!"}
                    </h3>
                    <p className="text-white/50 mb-10 text-lg">
                      {language === "fr" ? recommendation.messageFr : recommendation.message}
                    </p>
                    
                    <div className="flex flex-wrap justify-center gap-4 mb-10">
                      {recommendation.cars.map((car, i) => (
                        <motion.div
                          key={car}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.2 }}
                          className="relative group"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full blur-lg opacity-50 group-hover:opacity-80 transition-opacity" />
                          <div className="relative px-8 py-4 bg-black border border-white/20 rounded-full">
                            <span className="font-bold text-white">{car}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="flex flex-wrap justify-center gap-4">
                      <Magnetic>
                        <button
                          onClick={() => document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' })}
                          className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full font-bold hover:shadow-lg hover:shadow-purple-500/25 transition-shadow cursor-hover"
                          data-testid="button-view-cars"
                        >
                          {language === "fr" ? "VOIR CES VOITURES" : "VIEW THESE CARS"}
                        </button>
                      </Magnetic>
                      <Magnetic>
                        <button
                          onClick={resetQuiz}
                          className="px-8 py-4 border border-white/20 rounded-full font-bold hover:bg-white/5 transition-colors cursor-hover text-white"
                          data-testid="button-retake-quiz"
                        >
                          {language === "fr" ? "REFAIRE LE QUIZ" : "RETAKE QUIZ"}
                        </button>
                      </Magnetic>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}
