import { type Car, type InsertCar, type Reservation, type InsertReservation, type ContactSubmission, type InsertContact, cars, reservations, contactSubmissions } from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, desc, sql } from "drizzle-orm";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool);

export interface IStorage {
  getAllCars(): Promise<Car[]>;
  getCarById(id: string): Promise<Car | undefined>;
  createCar(car: InsertCar): Promise<Car>;
  updateCar(id: string, car: Partial<InsertCar>): Promise<Car | undefined>;
  deleteCar(id: string): Promise<boolean>;
  getFeaturedCars(): Promise<Car[]>;
  getActiveReservationsCount(carId: string): Promise<number>;
  getCarAvailability(carId: string): Promise<{ total: number; rented: number; available: number }>;
  
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  getReservationsByUser(userId: string): Promise<Reservation[]>;
  getAllReservations(): Promise<Reservation[]>;
  getReservationById(id: string): Promise<Reservation | undefined>;
  updateReservationStatus(id: string, status: string, adminResponse?: string): Promise<Reservation | undefined>;
  
  createContact(contact: InsertContact): Promise<ContactSubmission>;
  getAllContacts(): Promise<ContactSubmission[]>;
  getContactsByUser(userId: string): Promise<ContactSubmission[]>;
  updateContactStatus(id: string, status?: string, adminResponse?: string): Promise<ContactSubmission | undefined>;
  
  getCarRentalStats(): Promise<{ carId: string; carName: string; count: number }[]>;
}

export class DatabaseStorage implements IStorage {
  async getAllCars(): Promise<Car[]> {
    const result = await db.select().from(cars);
    return result.map(car => ({
      ...car,
      available: car.available ?? true,
    }));
  }

  async getCarById(id: string): Promise<Car | undefined> {
    const [car] = await db.select().from(cars).where(eq(cars.id, id));
    return car;
  }

  async createCar(insertCar: InsertCar): Promise<Car> {
    const [car] = await db.insert(cars).values(insertCar).returning();
    return car;
  }

  async updateCar(id: string, updates: Partial<InsertCar>): Promise<Car | undefined> {
    const [car] = await db.update(cars).set(updates).where(eq(cars.id, id)).returning();
    return car;
  }

  async deleteCar(id: string): Promise<boolean> {
    const result = await db.delete(cars).where(eq(cars.id, id)).returning();
    return result.length > 0;
  }

  async getFeaturedCars(): Promise<Car[]> {
    return await db.select().from(cars).where(eq(cars.featured, true));
  }

  async getActiveReservationsCount(carId: string): Promise<number> {
    const result = await db.select()
      .from(reservations)
      .where(sql`${reservations.carId} = ${carId} AND ${reservations.status} = 'accepted'`);
    return result.length;
  }

  async getCarAvailability(carId: string): Promise<{ total: number; rented: number; available: number }> {
    const car = await this.getCarById(carId);
    if (!car) {
      return { total: 0, rented: 0, available: 0 };
    }
    const rented = await this.getActiveReservationsCount(carId);
    const total = car.quantity || 1;
    return { total, rented, available: Math.max(0, total - rented) };
  }

  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    const [reservation] = await db.insert(reservations).values(insertReservation).returning();
    return reservation;
  }

  async getReservationsByUser(userId: string): Promise<Reservation[]> {
    return await db.select().from(reservations).where(eq(reservations.userId, userId)).orderBy(desc(reservations.createdAt));
  }

  async getAllReservations(): Promise<Reservation[]> {
    return await db.select().from(reservations).orderBy(desc(reservations.createdAt));
  }

  async getReservationById(id: string): Promise<Reservation | undefined> {
    const [reservation] = await db.select().from(reservations).where(eq(reservations.id, id));
    return reservation;
  }

  async updateReservationStatus(id: string, status: string, adminResponse?: string): Promise<Reservation | undefined> {
    const updates: { status: string; adminResponse?: string } = { status };
    if (adminResponse !== undefined) {
      updates.adminResponse = adminResponse;
    }
    const [reservation] = await db.update(reservations).set(updates).where(eq(reservations.id, id)).returning();
    
    if (reservation) {
      if (status === "accepted") {
        await db.update(cars).set({ available: false }).where(eq(cars.id, reservation.carId));
      } else if (status === "rejected") {
        const otherAccepted = await db.select()
          .from(reservations)
          .where(sql`${reservations.carId} = ${reservation.carId} AND ${reservations.status} = 'accepted' AND ${reservations.id} != ${id}`);
        
        if (otherAccepted.length === 0) {
          await db.update(cars).set({ available: true }).where(eq(cars.id, reservation.carId));
        }
      }
    }
    
    return reservation;
  }

  async createContact(insertContact: InsertContact): Promise<ContactSubmission> {
    const [contact] = await db.insert(contactSubmissions).values(insertContact).returning();
    return contact;
  }

  async getAllContacts(): Promise<ContactSubmission[]> {
    return await db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
  }

  async getContactsByUser(userId: string): Promise<ContactSubmission[]> {
    return await db.select().from(contactSubmissions).where(eq(contactSubmissions.userId, userId)).orderBy(desc(contactSubmissions.createdAt));
  }

  async updateContactStatus(id: string, status?: string, adminResponse?: string): Promise<ContactSubmission | undefined> {
    const updates: { status?: string; adminResponse?: string } = {};
    if (status !== undefined) {
      updates.status = status;
    }
    if (adminResponse !== undefined) {
      updates.adminResponse = adminResponse;
    }
    if (Object.keys(updates).length === 0) {
      const [contact] = await db.select().from(contactSubmissions).where(eq(contactSubmissions.id, id));
      return contact;
    }
    const [contact] = await db.update(contactSubmissions).set(updates).where(eq(contactSubmissions.id, id)).returning();
    return contact;
  }

  async getCarRentalStats(): Promise<{ carId: string; carName: string; count: number }[]> {
    const result = await db
      .select({
        carId: reservations.carId,
        carName: sql<string>`COALESCE(${cars.brand} || ' ' || ${cars.model}, 'Deleted Car')`,
        count: sql<number>`count(*)::int`,
      })
      .from(reservations)
      .leftJoin(cars, eq(reservations.carId, cars.id))
      .groupBy(reservations.carId, cars.brand, cars.model)
      .orderBy(desc(sql`count(*)`))
      .limit(10);
    
    return result.map(r => ({
      carId: r.carId,
      carName: r.carName,
      count: r.count,
    }));
  }
}

export const storage = new DatabaseStorage();
