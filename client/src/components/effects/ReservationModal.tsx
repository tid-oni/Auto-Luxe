import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Car, DollarSign, AlertTriangle, MessageCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import type { Car as CarType } from "@shared/schema";

interface ReservationModalProps {
  isOpen: boolean;
  car: CarType | null;
  onClose: () => void;
  onOpenAuth: () => void;
}

interface Availability {
  total: number;
  rented: number;
  available: number;
}

export default function ReservationModal({ isOpen, car, onClose, onOpenAuth }: ReservationModalProps) {
  const { isAuthenticated, user } = useAuth();
  const [formData, setFormData] = useState({
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    message: "",
  });
  const [totalPrice, setTotalPrice] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [loadingAvailability, setLoadingAvailability] = useState(false);

  useEffect(() => {
    if (car && formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      setTotalPrice(days * car.pricePerDay);
    }
  }, [car, formData.startDate, formData.endDate]);

  useEffect(() => {
    if (car && isOpen) {
      setFormData(prev => ({
        ...prev,
        message: `Hi, I'm interested in renting the ${car.brand} ${car.model}. Please contact me to discuss the details and finalize the booking.`,
      }));
      setSuccess(false);
      
      // Check availability
      setLoadingAvailability(true);
      fetch(`/api/cars/${car.id}/availability`)
        .then(res => res.json())
        .then(data => setAvailability(data))
        .catch(() => setAvailability(null))
        .finally(() => setLoadingAvailability(false));
    }
  }, [car, isOpen]);

  const isFullyBooked = availability && availability.available <= 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!car) return;
    
    if (!isAuthenticated) {
      onOpenAuth();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          carId: car.id,
          startDate: formData.startDate,
          endDate: formData.endDate,
          totalPrice,
          message: formData.message,
        }),
      });

      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json().catch(() => ({}));
        const errorMsg = data.error || "Failed to submit reservation request";
        alert(typeof errorMsg === "string" ? errorMsg : "Car may not be available for selected dates");
      }
    } catch (error) {
      alert("Failed to submit reservation request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !car) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-gradient-to-b from-zinc-900 to-black border border-white/10 shadow-2xl"
          data-testid="reservation-modal"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            data-testid="button-close-reservation"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          <div className="relative h-48 overflow-hidden rounded-t-3xl">
            <img
              src={car.imageUrl}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
            <div className="absolute bottom-4 left-6">
              <h2 className="text-3xl font-display font-bold text-white">
                {car.brand} {car.model}
              </h2>
              <p className="text-white/60">{car.year} • {car.category}</p>
            </div>
          </div>

          {success ? (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Car className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-2xl font-display font-bold text-white mb-2">Reservation Submitted!</h3>
              <p className="text-white/60 mb-6">
                Your reservation request has been submitted. Our team will review it and contact you shortly to finalize the booking details.
              </p>
              <button
                onClick={onClose}
                className="px-8 py-3 bg-primary text-black font-bold rounded-lg"
                data-testid="button-reservation-done"
              >
                Done
              </button>
            </div>
          ) : isFullyBooked ? (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-amber-400" />
              </div>
              <h3 className="text-2xl font-display font-bold text-white mb-2">Currently Unavailable</h3>
              <p className="text-white/60 mb-4">
                All units of the <span className="text-white font-semibold">{car.brand} {car.model}</span> are currently rented out.
              </p>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6 text-left">
                <p className="text-white/80 text-sm mb-3">
                  <span className="text-amber-400 font-semibold">What you can do:</span>
                </p>
                <ul className="text-white/60 text-sm space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Wait for this vehicle to become available again</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Browse our other luxury vehicles</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Contact us using the form below for assistance or to be notified when available</span>
                  </li>
                </ul>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-lg transition-colors"
                  data-testid="button-browse-other"
                >
                  Browse Other Cars
                </button>
                <a
                  href="#contact"
                  onClick={onClose}
                  className="flex-1 px-6 py-3 bg-primary hover:bg-primary/90 text-black font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                  data-testid="button-contact-us"
                >
                  <MessageCircle className="w-4 h-4" />
                  Contact Us
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-3 gap-4 p-4 bg-white/5 rounded-xl">
                <div className="text-center">
                  <p className="text-white/40 text-xs uppercase tracking-wider">0-60 mph</p>
                  <p className="text-white font-bold">{car.acceleration}</p>
                </div>
                <div className="text-center border-x border-white/10">
                  <p className="text-white/40 text-xs uppercase tracking-wider">Horsepower</p>
                  <p className="text-white font-bold">{car.horsepower} HP</p>
                </div>
                <div className="text-center">
                  <p className="text-white/40 text-xs uppercase tracking-wider">Top Speed</p>
                  <p className="text-white font-bold">{car.topSpeed} km/h</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-white/60 text-sm mb-2">
                    <Calendar className="w-4 h-4" />
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none"
                    required
                    data-testid="input-start-date"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-white/60 text-sm mb-2">
                    <Calendar className="w-4 h-4" />
                    End Date
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    min={formData.startDate}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none"
                    required
                    data-testid="input-end-date"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/60 text-sm mb-2">Message (Optional)</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none resize-none"
                  placeholder="Any special requests or questions..."
                  data-testid="input-reservation-message"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/20 rounded-xl">
                <div>
                  <p className="text-white/60 text-sm">Daily Rate</p>
                  <p className="text-white font-bold">${car.pricePerDay.toLocaleString()}/day</p>
                </div>
                <div className="text-right">
                  <p className="text-white/60 text-sm flex items-center gap-1 justify-end">
                    <DollarSign className="w-4 h-4" />
                    Estimated Total
                  </p>
                  <p className="text-primary text-2xl font-bold">${totalPrice.toLocaleString()}</p>
                </div>
              </div>

              {!isAuthenticated && (
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-center">
                  <p className="text-yellow-400 text-sm">
                    Please sign in to submit your reservation request
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-gradient-to-r from-primary to-primary/80 text-black font-bold rounded-lg uppercase tracking-widest disabled:opacity-50 hover:opacity-90 transition-opacity"
                data-testid="button-submit-reservation"
              >
                {submitting ? "Submitting..." : isAuthenticated ? "Submit Reservation Request" : "Sign In to Reserve"}
              </button>

              <p className="text-white/40 text-xs text-center">
                After submitting, our team will contact you via email or phone to finalize booking details, required documents, and payment.
              </p>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
