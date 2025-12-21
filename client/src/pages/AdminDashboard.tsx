import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { Canvas } from "@react-three/fiber";
import { useWebGL } from "@/hooks/useWebGL";
import ParticleField from "@/components/3d/ParticleField";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { Car, ContactSubmission, Reservation } from "@shared/schema";

type TabType = "fleet" | "messages" | "reservations" | "statistics";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("fleet");
  const [cars, setCars] = useState<Car[]>([]);
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [creatingReservationFromContact, setCreatingReservationFromContact] = useState<ContactSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [, setLocation] = useLocation();
  const webglSupported = useWebGL();

  const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setLocation("/admin");
        return;
      }
      
      try {
        const res = await fetch("/api/admin/verify", {
          headers: { "Authorization": `Bearer ${token}` },
        });
        if (!res.ok) {
          localStorage.removeItem("adminToken");
          setLocation("/admin");
          return;
        }
        fetchAllData();
      } catch {
        localStorage.removeItem("adminToken");
        setLocation("/admin");
      }
    };
    verifyToken();
  }, [setLocation]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [carsRes, contactsRes, reservationsRes, statsRes] = await Promise.all([
        fetch("/api/cars"),
        fetch("/api/admin/contacts", { headers: getAuthHeaders() }),
        fetch("/api/admin/reservations", { headers: getAuthHeaders() }),
        fetch("/api/admin/stats", { headers: getAuthHeaders() }),
      ]);
      
      setCars(await carsRes.json());
      setContacts(await contactsRes.json());
      setReservations(await reservationsRes.json());
      setStats(await statsRes.json());
    } catch (error) {
      console.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem("adminToken");
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
      });
    } catch {}
    localStorage.removeItem("adminToken");
    setLocation("/admin");
  };

  const handleDeleteCar = async (id: string) => {
    if (!confirm("Are you sure you want to delete this car?")) return;
    
    try {
      const res = await fetch(`/api/cars/${id}`, { 
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.status === 401) {
        localStorage.removeItem("adminToken");
        setLocation("/admin");
        return;
      }
      setCars(cars.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Failed to delete car");
    }
  };

  const handleUpdateContact = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/contacts/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const updated = await res.json();
        setContacts(contacts.map(c => c.id === id ? updated : c));
      }
    } catch (error) {
      console.error("Failed to update contact");
    }
  };

  const handleUpdateReservation = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/reservations/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations(reservations.map(r => r.id === id ? updated : r));
        fetchAllData();
      }
    } catch (error) {
      console.error("Failed to update reservation");
    }
  };

  const tabs = [
    { id: "fleet", label: "Fleet", count: cars.length },
    { id: "messages", label: "Messages", count: contacts.filter(c => c.status === "pending").length },
    { id: "reservations", label: "Reservations", count: reservations.filter(r => r.status === "pending").length },
    { id: "statistics", label: "Statistics", count: null },
  ];

  return (
    <div className="min-h-screen bg-black relative">
      {webglSupported && (
        <div className="fixed inset-0 z-0 opacity-30">
          <Canvas camera={{ position: [0, 0, 1] }}>
            <ParticleField />
          </Canvas>
        </div>
      )}

      <div className="relative z-10">
        <header className="border-b border-white/10 backdrop-blur-xl bg-black/50 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-2xl font-display font-bold text-white"
            >
              LUSION.CARS <span className="text-primary">ADMIN</span>
            </motion.h1>

            <div className="flex items-center gap-4">
              <motion.a
                href="/"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-white/50 hover:text-white text-sm transition-colors"
              >
                View Site
              </motion.a>
              <motion.button
                onClick={handleLogout}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                data-testid="button-admin-logout"
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors"
              >
                Logout
              </motion.button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-6">
            <div className="flex gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  data-testid={`tab-${tab.id}`}
                  className={`px-6 py-3 text-sm font-bold tracking-wider uppercase transition-all relative ${
                    activeTab === tab.id
                      ? "text-primary"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  {tab.label}
                  {tab.count !== null && tab.count > 0 && (
                    <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                      activeTab === tab.id ? "bg-primary text-black" : "bg-white/20"
                    }`}>
                      {tab.count}
                    </span>
                  )}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === "fleet" && (
                <FleetSection
                  cars={cars}
                  onAdd={() => setShowAddModal(true)}
                  onEdit={setEditingCar}
                  onDelete={handleDeleteCar}
                />
              )}
              {activeTab === "messages" && (
                <MessagesSection
                  contacts={contacts}
                  cars={cars}
                  onUpdate={handleUpdateContact}
                  onCreateReservation={setCreatingReservationFromContact}
                />
              )}
              {activeTab === "reservations" && (
                <ReservationsSection
                  reservations={reservations}
                  cars={cars}
                  onUpdate={handleUpdateReservation}
                />
              )}
              {activeTab === "statistics" && (
                <StatisticsSection stats={stats} />
              )}
            </>
          )}
        </main>
      </div>

      <AnimatePresence>
        {(showAddModal || editingCar) && (
          <CarFormModal
            car={editingCar}
            onClose={() => {
              setShowAddModal(false);
              setEditingCar(null);
            }}
            onSave={() => {
              fetchAllData();
              setShowAddModal(false);
              setEditingCar(null);
            }}
          />
        )}
        {creatingReservationFromContact && (
          <CreateReservationModal
            contact={creatingReservationFromContact}
            cars={cars}
            onClose={() => setCreatingReservationFromContact(null)}
            onSave={() => {
              fetchAllData();
              setCreatingReservationFromContact(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function FleetSection({ cars, onAdd, onEdit, onDelete }: {
  cars: Car[];
  onAdd: () => void;
  onEdit: (car: Car) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-4xl font-display font-bold text-white mb-2">Fleet Management</h2>
          <p className="text-white/50">{cars.length} vehicles in your collection</p>
        </motion.div>

        <motion.button
          onClick={onAdd}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          data-testid="button-add-car"
          className="px-6 py-3 bg-gradient-to-r from-primary to-primary/80 text-black font-bold rounded-lg uppercase tracking-widest text-sm"
        >
          + Add Vehicle
        </motion.button>
      </div>

      {cars.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
          <p className="text-white/50 text-lg mb-4">No vehicles in your fleet yet</p>
          <button onClick={onAdd} className="text-primary hover:underline">Add your first vehicle</button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car, index) => (
            <CarCard key={car.id} car={car} index={index} onEdit={() => onEdit(car)} onDelete={() => onDelete(car.id)} />
          ))}
        </div>
      )}
    </>
  );
}

function MessagesSection({ contacts, cars, onUpdate, onCreateReservation }: {
  contacts: ContactSubmission[];
  cars: Car[];
  onUpdate: (id: string, status: string) => void;
  onCreateReservation: (contact: ContactSubmission) => void;
}) {
  const pendingContacts = contacts.filter(c => c.status === "pending");
  const processedContacts = contacts.filter(c => c.status !== "pending");

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-4xl font-display font-bold text-white mb-2">Messages</h2>
        <p className="text-white/50">{pendingContacts.length} pending, {processedContacts.length} processed</p>
      </motion.div>

      {contacts.length === 0 ? (
        <div className="text-center py-20 text-white/50">No messages yet</div>
      ) : (
        <div className="space-y-4">
          {contacts.map((contact, index) => (
            <motion.div
              key={contact.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`backdrop-blur-xl border rounded-xl p-6 ${
                contact.status === "pending" 
                  ? "bg-white/5 border-primary/30" 
                  : "bg-white/5 border-white/10"
              }`}
              data-testid={`message-${contact.id}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-white">{contact.name}</h3>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded uppercase ${
                      contact.status === "pending" ? "bg-yellow-500/20 text-yellow-400" :
                      contact.status === "accepted" ? "bg-green-500/20 text-green-400" :
                      "bg-red-500/20 text-red-400"
                    }`}>
                      {contact.status}
                    </span>
                  </div>
                  <p className="text-white/50 text-sm mb-2">{contact.email}</p>
                  <p className="text-white/80">{contact.message}</p>
                  <p className="text-white/30 text-xs mt-3">
                    {contact.createdAt ? new Date(contact.createdAt).toLocaleString() : "Unknown date"}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  {contact.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => onUpdate(contact.id, "accepted")}
                        data-testid={`accept-message-${contact.id}`}
                        className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 text-sm rounded-lg transition-colors"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => onUpdate(contact.id, "rejected")}
                        data-testid={`reject-message-${contact.id}`}
                        className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm rounded-lg transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {contact.status === "accepted" && (
                    <button
                      onClick={() => onCreateReservation(contact)}
                      data-testid={`create-reservation-${contact.id}`}
                      className="px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary text-sm rounded-lg transition-colors"
                    >
                      Create Reservation
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </>
  );
}

function ReservationsSection({ reservations, cars, onUpdate }: {
  reservations: Reservation[];
  cars: Car[];
  onUpdate: (id: string, status: string) => void;
}) {
  const getCarName = (carId: string) => {
    const car = cars.find(c => c.id === carId);
    return car ? `${car.brand} ${car.model}` : "Unknown Car";
  };

  const pendingReservations = reservations.filter(r => r.status === "pending");

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-4xl font-display font-bold text-white mb-2">Reservations</h2>
        <p className="text-white/50">{pendingReservations.length} pending, {reservations.length} total</p>
      </motion.div>

      {reservations.length === 0 ? (
        <div className="text-center py-20 text-white/50">No reservations yet</div>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation, index) => (
            <motion.div
              key={reservation.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`backdrop-blur-xl border rounded-xl p-6 ${
                reservation.status === "pending" 
                  ? "bg-white/5 border-primary/30" 
                  : "bg-white/5 border-white/10"
              }`}
              data-testid={`reservation-${reservation.id}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-white">{getCarName(reservation.carId)}</h3>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded uppercase ${
                      reservation.status === "pending" ? "bg-yellow-500/20 text-yellow-400" :
                      reservation.status === "accepted" ? "bg-green-500/20 text-green-400" :
                      "bg-red-500/20 text-red-400"
                    }`}>
                      {reservation.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-white/40">Start Date</p>
                      <p className="text-white">{reservation.startDate}</p>
                    </div>
                    <div>
                      <p className="text-white/40">End Date</p>
                      <p className="text-white">{reservation.endDate}</p>
                    </div>
                    <div>
                      <p className="text-white/40">Total Price</p>
                      <p className="text-primary font-bold">${reservation.totalPrice.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-white/40">User ID</p>
                      <p className="text-white/60 text-xs truncate">{reservation.userId}</p>
                    </div>
                  </div>
                  {reservation.message && (
                    <p className="text-white/60 mt-3 text-sm">"{reservation.message}"</p>
                  )}
                </div>

                {reservation.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => onUpdate(reservation.id, "accepted")}
                      data-testid={`accept-reservation-${reservation.id}`}
                      className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 text-sm rounded-lg transition-colors"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => onUpdate(reservation.id, "rejected")}
                      data-testid={`reject-reservation-${reservation.id}`}
                      className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm rounded-lg transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </>
  );
}

function StatisticsSection({ stats }: { stats: any }) {
  if (!stats) return <div className="text-center py-20 text-white/50">Loading statistics...</div>;

  const chartData = stats.carRentalStats?.map((s: any) => ({
    name: s.carName.length > 15 ? s.carName.substring(0, 15) + "..." : s.carName,
    rentals: s.count,
  })) || [];

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-4xl font-display font-bold text-white mb-2">Statistics</h2>
        <p className="text-white/50">Overview of your rental business</p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Available Cars" value={stats.availableCars ?? stats.totalCars} color="primary" />
        <StatCard label="Currently Rented" value={stats.rentedCars ?? 0} color="blue" />
        <StatCard label="Pending Reservations" value={stats.pendingReservations} color="yellow" />
        <StatCard label="Active Rentals" value={stats.activeRentals ?? 0} color="green" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
      >
        <h3 className="text-xl font-display font-bold text-white mb-6">Most Rented Cars</h3>
        
        {chartData.length === 0 ? (
          <div className="text-center py-10 text-white/50">No rental data yet</div>
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" stroke="#666" fontSize={12} />
                <YAxis stroke="#666" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1a1a1a",
                    border: "1px solid #333",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "#fff" }}
                />
                <Bar dataKey="rentals" fill="#a78bfa" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </motion.div>
    </>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colorClasses = {
    primary: "from-primary/20 to-primary/5 border-primary/30",
    blue: "from-blue-500/20 to-blue-500/5 border-blue-500/30",
    yellow: "from-yellow-500/20 to-yellow-500/5 border-yellow-500/30",
    purple: "from-purple-500/20 to-purple-500/5 border-purple-500/30",
    green: "from-green-500/20 to-green-500/5 border-green-500/30",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`backdrop-blur-xl bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} border rounded-xl p-6`}
    >
      <p className="text-white/50 text-sm uppercase tracking-wider mb-2">{label}</p>
      <p className="text-4xl font-display font-bold text-white">{value}</p>
    </motion.div>
  );
}

function CarCard({ car, index, onEdit, onDelete }: {
  car: Car;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group relative backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-primary/30 transition-all"
      data-testid={`card-car-${car.id}`}
    >
      <div className="aspect-video relative overflow-hidden">
        <img src={car.imageUrl} alt={car.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        
        <div className="absolute top-3 left-3 flex gap-2">
          {car.featured && (
            <span className="px-2 py-1 bg-primary text-black text-xs font-bold rounded uppercase">Featured</span>
          )}
          <span className={`px-2 py-1 text-xs font-bold rounded uppercase ${
            car.available !== false 
              ? "bg-green-500/90 text-white" 
              : "bg-red-500/90 text-white"
          }`}>
            {car.available !== false ? "Available" : "Rented"}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-xl font-display font-bold text-white mb-1">{car.brand} {car.model}</h3>
        <p className="text-white/50 text-sm mb-3">{car.year} • {car.category}</p>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-primary font-bold">${car.pricePerDay.toLocaleString()}/day</span>
          <span className="text-white/40">{car.horsepower} HP</span>
        </div>

        <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
          <button onClick={onEdit} data-testid={`button-edit-car-${car.id}`} className="flex-1 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors">
            Edit
          </button>
          <button onClick={onDelete} data-testid={`button-delete-car-${car.id}`} className="flex-1 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm rounded-lg transition-colors">
            Delete
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function CarFormModal({ car, onClose, onSave }: {
  car: Car | null;
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    name: car?.name || "",
    brand: car?.brand || "",
    model: car?.model || "",
    year: car?.year || new Date().getFullYear(),
    pricePerDay: car?.pricePerDay || 500,
    horsepower: car?.horsepower || 500,
    acceleration: car?.acceleration || "3.5s",
    topSpeed: car?.topSpeed || 200,
    transmission: car?.transmission || "Automatic",
    imageUrl: car?.imageUrl || "",
    category: car?.category || "Supercar",
    available: car?.available ?? true,
    featured: car?.featured ?? false,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const url = car ? `/api/cars/${car.id}` : "/api/cars";
      const method = car ? "PUT" : "POST";
      const token = localStorage.getItem("adminToken");
      
      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      
      if (res.status === 401) {
        localStorage.removeItem("adminToken");
        window.location.href = "/admin";
        return;
      }
      
      onSave();
    } catch (error) {
      console.error("Failed to save car");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      
      <motion.div
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-zinc-900 border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <h3 className="text-xl font-display font-bold text-white">
            {car ? "Edit Vehicle" : "Add New Vehicle"}
          </h3>
          <button onClick={onClose} className="text-white/50 hover:text-white text-2xl">×</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Brand</label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                data-testid="input-car-brand"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Model</label>
              <input
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                data-testid="input-car-model"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Display Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              data-testid="input-car-name"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
              placeholder="e.g., Lamborghini Huracán EVO"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Year</label>
              <input
                type="number"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                data-testid="input-car-year"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Price/Day ($)</label>
              <input
                type="number"
                value={formData.pricePerDay}
                onChange={(e) => setFormData({ ...formData, pricePerDay: parseInt(e.target.value) })}
                data-testid="input-car-price"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                data-testid="select-car-category"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
              >
                <option value="Supercar">Supercar</option>
                <option value="Hypercar">Hypercar</option>
                <option value="Luxury">Luxury</option>
                <option value="Sports">Sports</option>
                <option value="SUV">SUV</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Horsepower</label>
              <input
                type="number"
                value={formData.horsepower}
                onChange={(e) => setFormData({ ...formData, horsepower: parseInt(e.target.value) })}
                data-testid="input-car-hp"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">0-60 mph</label>
              <input
                type="text"
                value={formData.acceleration}
                onChange={(e) => setFormData({ ...formData, acceleration: e.target.value })}
                data-testid="input-car-accel"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                placeholder="3.5s"
                required
              />
            </div>
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Top Speed</label>
              <input
                type="number"
                value={formData.topSpeed}
                onChange={(e) => setFormData({ ...formData, topSpeed: parseInt(e.target.value) })}
                data-testid="input-car-speed"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Transmission</label>
              <select
                value={formData.transmission}
                onChange={(e) => setFormData({ ...formData, transmission: e.target.value })}
                data-testid="select-car-trans"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
              >
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
                <option value="DCT">DCT</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Image URL</label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              data-testid="input-car-image"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
              placeholder="https://..."
              required
            />
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.available}
                onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                data-testid="checkbox-car-available"
                className="w-5 h-5 rounded bg-white/5 border-white/10"
              />
              <span className="text-white/70">Available for rent</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                data-testid="checkbox-car-featured"
                className="w-5 h-5 rounded bg-white/5 border-white/10"
              />
              <span className="text-white/70">Featured on homepage</span>
            </label>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              data-testid="button-save-car"
              className="flex-1 py-3 bg-gradient-to-r from-primary to-primary/80 text-black font-bold rounded-lg uppercase tracking-widest text-sm disabled:opacity-50"
            >
              {saving ? "Saving..." : car ? "Update Vehicle" : "Add Vehicle"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function CreateReservationModal({ contact, cars, onClose, onSave }: {
  contact: ContactSubmission;
  cars: Car[];
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    carId: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    totalPrice: 0,
  });
  const [saving, setSaving] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  const selectedCar = cars.find(c => c.id === formData.carId);

  useEffect(() => {
    if (selectedCar && formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      setFormData(prev => ({ ...prev, totalPrice: days * selectedCar.pricePerDay }));
    }
  }, [formData.carId, formData.startDate, formData.endDate, selectedCar]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.carId) {
      alert("Please select a car");
      return;
    }
    
    setSaving(true);
    try {
      const res = await fetch("/api/admin/reservations/create", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...formData,
          userId: contact.userId || `guest:${contact.email}`,
          status: "accepted",
          message: `Created from contact: ${contact.name} (${contact.email}) - ${contact.message}`,
        }),
      });
      
      if (res.ok) {
        onSave();
      } else {
        const data = await res.json().catch(() => ({}));
        const errorMsg = data.error || "Failed to create reservation";
        alert(typeof errorMsg === "string" ? errorMsg : "Failed to create reservation. Car may not be available.");
      }
    } catch (error) {
      alert("Failed to create reservation");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-gradient-to-b from-zinc-900 to-black border border-white/10 rounded-2xl p-8"
        data-testid="create-reservation-modal"
      >
        <h2 className="text-2xl font-display font-bold text-white mb-2">Create Reservation</h2>
        <p className="text-white/50 mb-6">For: {contact.name} ({contact.email})</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Select Car</label>
            <select
              value={formData.carId}
              onChange={(e) => setFormData({ ...formData, carId: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
              required
              data-testid="select-reservation-car"
            >
              <option value="">Choose a vehicle...</option>
              {cars.filter(c => c.available !== false).map(car => (
                <option key={car.id} value={car.id}>
                  {car.brand} {car.model} - ${car.pricePerDay}/day
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                required
                data-testid="input-reservation-start"
              />
            </div>
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">End Date</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white"
                required
                data-testid="input-reservation-end"
              />
            </div>
          </div>

          {selectedCar && (
            <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
              <p className="text-white/50 text-sm">Selected: <span className="text-white font-bold">{selectedCar.brand} {selectedCar.model}</span></p>
              <p className="text-primary text-2xl font-bold mt-2">${formData.totalPrice.toLocaleString()} total</p>
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !formData.carId}
              className="flex-1 py-3 bg-gradient-to-r from-primary to-primary/80 text-black font-bold rounded-lg uppercase tracking-widest text-sm disabled:opacity-50"
              data-testid="button-create-reservation"
            >
              {saving ? "Creating..." : "Create Reservation"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
