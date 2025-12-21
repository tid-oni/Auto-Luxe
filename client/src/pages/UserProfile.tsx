import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { X, Calendar, Car, Clock, CheckCircle, XCircle, AlertCircle, MessageSquare } from "lucide-react";
import type { Reservation, Car as CarType, ContactSubmission } from "@shared/schema";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
  const { user, logout } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [messages, setMessages] = useState<ContactSubmission[]>([]);
  const [cars, setCars] = useState<CarType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reservationsRes, carsRes, messagesRes] = await Promise.all([
        fetch("/api/reservations", { credentials: "include" }),
        fetch("/api/cars"),
        fetch("/api/contact", { credentials: "include" }),
      ]);
      
      if (reservationsRes.ok) {
        setReservations(await reservationsRes.json());
      }
      if (messagesRes.ok) {
        setMessages(await messagesRes.json());
      }
      setCars(await carsRes.json());
    } catch (error) {
      console.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const getCarDetails = (carId: string) => {
    return cars.find(c => c.id === carId);
  };

  const getReservationStatus = (reservation: Reservation) => {
    const status = reservation.status || "pending";
    if (status === "rejected") return "rejected";
    if (status === "pending") return "pending";
    
    if (!reservation.endDate) return "reserved";
    
    try {
      const endDate = new Date(reservation.endDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (endDate < today) return "finished";
    } catch {
      return "reserved";
    }
    return "reserved";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "reserved":
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case "finished":
        return <CheckCircle className="w-5 h-5 text-blue-400" />;
      case "rejected":
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "reserved":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "finished":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "rejected":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      default:
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "reserved": return "Reserved";
      case "finished": return "Completed";
      case "rejected": return "Rejected";
      default: return "Pending";
    }
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  if (!isOpen) return null;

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
          className="relative w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-3xl bg-gradient-to-b from-zinc-900 to-black border border-white/10 shadow-2xl"
          data-testid="user-profile-modal"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            data-testid="button-close-profile"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          <div className="p-8 border-b border-white/10">
            <div className="flex items-center gap-4">
              {user?.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt=""
                  className="w-16 h-16 rounded-full object-cover border-2 border-primary"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary">
                    {user?.firstName?.[0] || user?.email?.[0] || "U"}
                  </span>
                </div>
              )}
              <div>
                <h2 className="text-2xl font-display font-bold text-white">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-white/50">{user?.email}</p>
              </div>
            </div>
          </div>

          <div className="p-8 overflow-y-auto max-h-[calc(85vh-200px)]">
            <div className="flex items-center gap-3 mb-6">
              <Car className="w-5 h-5 text-primary" />
              <h3 className="text-xl font-display font-bold text-white">My Reservations</h3>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : reservations.length === 0 ? (
              <div className="text-center py-12">
                <Car className="w-12 h-12 text-white/20 mx-auto mb-4" />
                <p className="text-white/50 mb-2">No reservations yet</p>
                <p className="text-white/30 text-sm">
                  Browse our fleet and make your first reservation
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reservations.map((reservation) => {
                  const car = getCarDetails(reservation.carId);
                  const displayStatus = getReservationStatus(reservation);
                  return (
                    <motion.div
                      key={reservation.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden"
                      data-testid={`reservation-card-${reservation.id}`}
                    >
                      <div className="flex">
                        {car?.imageUrl && (
                          <div className="w-32 h-24 flex-shrink-0">
                            <img
                              src={car.imageUrl}
                              alt={car.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1 p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-bold text-white">
                                {car ? `${car.brand} ${car.model}` : "Unknown Car"}
                              </h4>
                              <div className="flex items-center gap-4 mt-1 text-sm text-white/50">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  {reservation.startDate} - {reservation.endDate}
                                </span>
                              </div>
                            </div>
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase border ${getStatusColor(displayStatus)}`}>
                              {getStatusIcon(displayStatus)}
                              {getStatusLabel(displayStatus)}
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                            <span className="text-primary font-bold">
                              ${reservation.totalPrice.toLocaleString()}
                            </span>
                            
                            {displayStatus === "reserved" && (
                              <span className="text-xs text-white/40">
                                Contact us to complete your booking
                              </span>
                            )}
                            {displayStatus === "pending" && (
                              <span className="text-xs text-white/40 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Awaiting approval
                              </span>
                            )}
                            {displayStatus === "finished" && (
                              <span className="text-xs text-green-400/70">
                                Thank you for renting with us!
                              </span>
                            )}
                            {displayStatus === "rejected" && (
                              <span className="text-xs text-white/40">
                                Car unavailable for selected dates
                              </span>
                            )}
                          </div>

                          {reservation.adminResponse && (
                            <div className="mt-3 p-3 bg-white/5 rounded-lg">
                              <p className="text-xs text-white/40 mb-1">Admin Response:</p>
                              <p className="text-sm text-white/70">{reservation.adminResponse}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {messages.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center gap-3 mb-6">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-display font-bold text-white">My Messages</h3>
                </div>
                
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white/5 border border-white/10 rounded-2xl p-4"
                      data-testid={`message-card-${msg.id}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-white/50 text-sm">
                          {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : ""}
                        </p>
                        <span className={`px-2 py-0.5 text-xs font-bold rounded uppercase ${
                          msg.status === "pending" ? "bg-yellow-500/20 text-yellow-400" :
                          msg.status === "accepted" ? "bg-green-500/20 text-green-400" :
                          "bg-red-500/20 text-red-400"
                        }`}>
                          {msg.status}
                        </span>
                      </div>
                      <p className="text-white/80 mb-3">{msg.message}</p>
                      
                      {msg.adminResponse && (
                        <div className="mt-3 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                          <p className="text-xs text-primary/60 mb-1 uppercase tracking-wider">Admin Reply</p>
                          <p className="text-white/80">{msg.adminResponse}</p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 p-4 bg-primary/10 border border-primary/20 rounded-xl">
              <h4 className="font-bold text-primary mb-2">Next Steps for Approved Reservations</h4>
              <p className="text-sm text-white/60">
                Once your reservation is approved, our team will contact you via email or phone to finalize the booking details, 
                including required documents (valid driver's license, ID, proof of insurance) and payment arrangements.
              </p>
            </div>
          </div>

          <div className="p-6 border-t border-white/10 flex justify-end">
            <button
              onClick={handleLogout}
              data-testid="button-profile-logout"
              className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-sm"
            >
              Sign Out
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
