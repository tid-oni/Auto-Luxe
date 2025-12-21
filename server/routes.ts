import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage, db } from "./storage";
import { insertCarSchema, insertReservationSchema, insertContactSchema, cars } from "@shared/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import crypto from "crypto";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

const validTokens = new Set<string>();

function generateToken(): string {
  const token = crypto.randomBytes(32).toString("hex");
  validTokens.add(token);
  return token;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  const token = authHeader.substring(7);
  if (!validTokens.has(token)) {
    return res.status(401).json({ error: "Invalid token" });
  }
  
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Public: Get all cars
  app.get("/api/cars", async (req, res) => {
    try {
      const cars = await storage.getAllCars();
      res.json(cars);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cars" });
    }
  });

  // Public: Get featured cars
  app.get("/api/cars/featured", async (req, res) => {
    try {
      const cars = await storage.getFeaturedCars();
      res.json(cars);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch featured cars" });
    }
  });

  // Public: Get single car
  app.get("/api/cars/:id", async (req, res) => {
    try {
      const car = await storage.getCarById(req.params.id);
      if (!car) {
        return res.status(404).json({ error: "Car not found" });
      }
      res.json(car);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch car" });
    }
  });

  // Admin Protected: Create car
  app.post("/api/cars", requireAdminAuth, async (req, res) => {
    try {
      const validated = insertCarSchema.parse(req.body);
      const car = await storage.createCar(validated);
      res.status(201).json(car);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create car" });
    }
  });

  // Admin Protected: Update car
  app.put("/api/cars/:id", requireAdminAuth, async (req, res) => {
    try {
      const car = await storage.updateCar(req.params.id, req.body);
      if (!car) {
        return res.status(404).json({ error: "Car not found" });
      }
      res.json(car);
    } catch (error) {
      res.status(500).json({ error: "Failed to update car" });
    }
  });

  // Admin Protected: Delete car
  app.delete("/api/cars/:id", requireAdminAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteCar(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Car not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete car" });
    }
  });

  // Get car availability (public)
  app.get("/api/cars/:id/availability", async (req, res) => {
    try {
      const availability = await storage.getCarAvailability(req.params.id);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ error: "Failed to check availability" });
    }
  });

  // User Protected: Create reservation
  app.post("/api/reservations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const validated = insertReservationSchema.parse({ ...req.body, userId });
      
      // Check if car has available units
      const availability = await storage.getCarAvailability(validated.carId);
      if (availability.available <= 0) {
        return res.status(400).json({ 
          error: "This vehicle is currently fully booked. Please wait for availability or contact us for alternatives." 
        });
      }
      
      const reservation = await storage.createReservation(validated);
      res.status(201).json(reservation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create reservation" });
    }
  });

  // User Protected: Get user's reservations
  app.get("/api/reservations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const reservations = await storage.getReservationsByUser(userId);
      res.json(reservations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reservations" });
    }
  });

  // User Protected: Get user's contact messages
  app.get("/api/contact", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const contacts = await storage.getContactsByUser(userId);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // User Protected: Submit contact form (requires authentication)
  app.post("/api/contact", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const validated = insertContactSchema.parse({ ...req.body, userId });
      const contact = await storage.createContact(validated);
      res.status(201).json(contact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to submit contact" });
    }
  });

  // Admin login
  app.post("/api/admin/login", async (req, res) => {
    const { username, password } = req.body;
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      const token = generateToken();
      res.json({ success: true, token });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Admin logout
  app.post("/api/admin/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      validTokens.delete(token);
    }
    res.json({ success: true });
  });

  // Verify admin token
  app.get("/api/admin/verify", requireAdminAuth, (req, res) => {
    res.json({ valid: true });
  });

  // Admin: Get all contact submissions
  app.get("/api/admin/contacts", requireAdminAuth, async (req, res) => {
    try {
      const contacts = await storage.getAllContacts();
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  // Admin: Update contact status (accept/reject)
  const statusUpdateSchema = z.object({
    status: z.enum(["pending", "accepted", "rejected", "completed"]),
    adminResponse: z.string().optional(),
  });

  app.patch("/api/admin/contacts/:id", requireAdminAuth, async (req, res) => {
    try {
      const validated = statusUpdateSchema.parse(req.body);
      const contact = await storage.updateContactStatus(req.params.id, validated.status, validated.adminResponse);
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.json(contact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update contact" });
    }
  });

  // Admin: Reply to contact message
  app.patch("/api/admin/contacts/:id/reply", requireAdminAuth, async (req, res) => {
    try {
      const { adminResponse } = req.body;
      if (!adminResponse || typeof adminResponse !== "string") {
        return res.status(400).json({ error: "Reply message is required" });
      }
      const contact = await storage.updateContactStatus(req.params.id, undefined, adminResponse);
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.json(contact);
    } catch (error) {
      res.status(500).json({ error: "Failed to send reply" });
    }
  });

  // Admin: Get all reservations
  app.get("/api/admin/reservations", requireAdminAuth, async (req, res) => {
    try {
      const reservations = await storage.getAllReservations();
      res.json(reservations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reservations" });
    }
  });

  // Admin: Create reservation directly (from contact message)
  const adminCreateReservationSchema = z.object({
    carId: z.string().min(1),
    userId: z.string().min(1),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    totalPrice: z.number().min(0),
    message: z.string().optional(),
    status: z.enum(["pending", "accepted", "rejected"]).default("accepted"),
  });

  app.post("/api/admin/reservations/create", requireAdminAuth, async (req, res) => {
    try {
      const validated = adminCreateReservationSchema.parse(req.body);
      
      const car = await storage.getCarById(validated.carId);
      if (!car) {
        return res.status(400).json({ error: "Car not found" });
      }
      
      if (car.available === false && validated.status === "accepted") {
        return res.status(400).json({ error: "Car is not available for rent" });
      }
      
      const reservation = await storage.createReservation({
        carId: validated.carId,
        userId: validated.userId,
        startDate: validated.startDate,
        endDate: validated.endDate,
        totalPrice: validated.totalPrice,
        message: validated.message || "",
        status: validated.status,
      });
      
      if (validated.status === "accepted") {
        await db.update(cars).set({ available: false }).where(eq(cars.id, validated.carId));
      }
      
      res.status(201).json(reservation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating reservation:", error);
      res.status(500).json({ error: "Failed to create reservation" });
    }
  });

  // Admin: Update reservation status (accept/reject)
  app.patch("/api/admin/reservations/:id", requireAdminAuth, async (req, res) => {
    try {
      const validated = statusUpdateSchema.parse(req.body);
      const reservation = await storage.updateReservationStatus(req.params.id, validated.status, validated.adminResponse);
      if (!reservation) {
        return res.status(404).json({ error: "Reservation not found" });
      }
      res.json(reservation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update reservation" });
    }
  });

  // Admin: End reservation (complete it and make car available)
  app.post("/api/admin/reservations/:id/end", requireAdminAuth, async (req, res) => {
    try {
      const reservation = await storage.getReservationById(req.params.id);
      if (!reservation) {
        return res.status(404).json({ error: "Reservation not found" });
      }
      
      const updated = await storage.updateReservationStatus(req.params.id, "completed");
      if (updated) {
        await db.update(cars).set({ available: true }).where(eq(cars.id, reservation.carId));
      }
      
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to end reservation" });
    }
  });

  // Admin: Get rental statistics
  app.get("/api/admin/stats", requireAdminAuth, async (req, res) => {
    try {
      const stats = await storage.getCarRentalStats();
      const allCars = await storage.getAllCars();
      const reservations = await storage.getAllReservations();
      const contacts = await storage.getAllContacts();
      
      const activeRentals = reservations.filter(r => r.status === "accepted");
      const availableCars = allCars.filter(c => c.available !== false);
      const rentedCars = allCars.filter(c => c.available === false);
      
      res.json({
        totalCars: allCars.length,
        availableCars: availableCars.length,
        rentedCars: rentedCars.length,
        totalReservations: reservations.length,
        pendingReservations: reservations.filter(r => r.status === "pending").length,
        activeRentals: activeRentals.length,
        totalContacts: contacts.length,
        pendingContacts: contacts.filter(c => c.status === "pending").length,
        carRentalStats: stats,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  return httpServer;
}
