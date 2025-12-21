import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { Canvas } from "@react-three/fiber";
import { useWebGL } from "@/hooks/useWebGL";
import ParticleField from "@/components/3d/ParticleField";
import type { Car } from "@shared/schema";

export default function AdminDashboard() {
  const [cars, setCars] = useState<Car[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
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
        fetchCars();
      } catch {
        localStorage.removeItem("adminToken");
        setLocation("/admin");
      }
    };
    verifyToken();
  }, [setLocation]);

  const fetchCars = async () => {
    try {
      const res = await fetch("/api/cars");
      const data = await res.json();
      setCars(data);
    } catch (error) {
      console.error("Failed to fetch cars");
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

  const handleDelete = async (id: string) => {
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
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-4xl font-display font-bold text-white mb-2">
                Fleet Management
              </h2>
              <p className="text-white/50">
                {cars.length} vehicles in your collection
              </p>
            </motion.div>

            <motion.button
              onClick={() => setShowAddModal(true)}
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

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : cars.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20"
            >
              <p className="text-white/50 text-lg mb-4">No vehicles in your fleet yet</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="text-primary hover:underline"
              >
                Add your first vehicle
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cars.map((car, index) => (
                <CarCard
                  key={car.id}
                  car={car}
                  index={index}
                  onEdit={() => setEditingCar(car)}
                  onDelete={() => handleDelete(car.id)}
                />
              ))}
            </div>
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
              fetchCars();
              setShowAddModal(false);
              setEditingCar(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CarCard({
  car,
  index,
  onEdit,
  onDelete,
}: {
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
        <img
          src={car.imageUrl}
          alt={car.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        
        {car.featured && (
          <span className="absolute top-3 left-3 px-2 py-1 bg-primary text-black text-xs font-bold rounded uppercase">
            Featured
          </span>
        )}
        
        <span className={`absolute top-3 right-3 px-2 py-1 text-xs font-bold rounded uppercase ${
          car.available ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
        }`}>
          {car.available ? "Available" : "Rented"}
        </span>
      </div>

      <div className="p-5">
        <h3 className="text-xl font-display font-bold text-white mb-1">
          {car.brand} {car.model}
        </h3>
        <p className="text-white/50 text-sm mb-3">{car.year} • {car.category}</p>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-primary font-bold">
            ${car.pricePerDay.toLocaleString()}/day
          </span>
          <span className="text-white/40">{car.horsepower} HP</span>
        </div>

        <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
          <button
            onClick={onEdit}
            data-testid={`button-edit-car-${car.id}`}
            className="flex-1 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            data-testid={`button-delete-car-${car.id}`}
            className="flex-1 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm rounded-lg transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function CarFormModal({
  car,
  onClose,
  onSave,
}: {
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
          <button
            onClick={onClose}
            className="text-white/50 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                Brand
              </label>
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
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                Model
              </label>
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
            <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
              Display Name
            </label>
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
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                Year
              </label>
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
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                Price/Day ($)
              </label>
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
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                Category
              </label>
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
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                Horsepower
              </label>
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
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                0-60 mph
              </label>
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
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                Top Speed
              </label>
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
              <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
                Transmission
              </label>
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
            <label className="block text-white/60 text-xs uppercase tracking-widest mb-2">
              Image URL
            </label>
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
