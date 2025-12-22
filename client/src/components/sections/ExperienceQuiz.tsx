import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/i18n/LanguageContext";
import Magnetic from "@/components/effects/Magnetic";
import RevealText from "@/components/effects/RevealText";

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
    <section id="quiz" className="py-32 px-4 md:px-12 bg-black relative">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <RevealText 
            text={language === "fr" ? "TROUVEZ VOTRE BÊTE" : "FIND YOUR BEAST"} 
            className="text-4xl md:text-6xl font-display font-bold mb-4" 
          />
          <p className="text-muted-foreground max-w-md mx-auto">
            {language === "fr" 
              ? "Répondez à quelques questions et nous trouverons la voiture parfaite pour vous."
              : "Answer a few questions and we'll find the perfect car for you."}
          </p>
        </motion.div>

        {!isOpen ? (
          <Magnetic>
            <motion.button
              onClick={() => setIsOpen(true)}
              className="px-8 py-4 bg-primary text-white rounded-full font-bold tracking-wide hover:bg-primary/80 transition-colors cursor-hover"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              data-testid="button-start-quiz"
            >
              {language === "fr" ? "COMMENCER LE QUIZ" : "START THE QUIZ"}
            </motion.button>
          </Magnetic>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 md:p-12"
          >
            <AnimatePresence mode="wait">
              {!showResult ? (
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-8">
                    <div className="flex justify-center gap-2 mb-6">
                      {questions.map((_, i) => (
                        <div
                          key={i}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            i <= currentStep ? "bg-primary" : "bg-white/20"
                          }`}
                        />
                      ))}
                    </div>
                    <h3 className="text-2xl md:text-3xl font-display font-bold mb-2">
                      {language === "fr" ? questions[currentStep].questionFr : questions[currentStep].question}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {language === "fr" ? `Question ${currentStep + 1} sur ${questions.length}` : `Question ${currentStep + 1} of ${questions.length}`}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {questions[currentStep].options.map((option) => (
                      <motion.button
                        key={option.value}
                        onClick={() => handleAnswer(questions[currentStep].id, option.value)}
                        className={`p-6 rounded-xl border transition-all cursor-hover text-left ${
                          answers[questions[currentStep].id] === option.value
                            ? "border-primary bg-primary/10"
                            : "border-white/10 hover:border-white/30 hover:bg-white/5"
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        data-testid={`option-${option.value}`}
                      >
                        <span className="text-3xl mb-2 block">{option.icon}</span>
                        <span className="font-bold">{language === "fr" ? option.labelFr : option.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center"
                >
                  <div className="text-6xl mb-6">🎉</div>
                  <h3 className="text-2xl md:text-3xl font-display font-bold mb-4">
                    {language === "fr" ? "Votre Match Parfait!" : "Your Perfect Match!"}
                  </h3>
                  <p className="text-muted-foreground mb-8">
                    {language === "fr" ? recommendation.messageFr : recommendation.message}
                  </p>
                  
                  <div className="flex flex-wrap justify-center gap-4 mb-8">
                    {recommendation.cars.map((car) => (
                      <motion.div
                        key={car}
                        className="px-6 py-3 bg-primary/20 border border-primary/30 rounded-full"
                        whileHover={{ scale: 1.05 }}
                      >
                        <span className="font-bold">{car}</span>
                      </motion.div>
                    ))}
                  </div>

                  <div className="flex justify-center gap-4">
                    <Magnetic>
                      <button
                        onClick={() => document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' })}
                        className="px-6 py-3 bg-primary text-white rounded-full font-bold hover:bg-primary/80 transition-colors cursor-hover"
                        data-testid="button-view-cars"
                      >
                        {language === "fr" ? "VOIR CES VOITURES" : "VIEW THESE CARS"}
                      </button>
                    </Magnetic>
                    <Magnetic>
                      <button
                        onClick={resetQuiz}
                        className="px-6 py-3 border border-white/20 rounded-full font-bold hover:bg-white/10 transition-colors cursor-hover"
                        data-testid="button-retake-quiz"
                      >
                        {language === "fr" ? "REFAIRE LE QUIZ" : "RETAKE QUIZ"}
                      </button>
                    </Magnetic>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
