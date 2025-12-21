import { type Car, type InsertCar, type Reservation, type InsertReservation, type ContactSubmission, type InsertContact, cars, reservations, contactSubmissions } from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, desc } from "drizzle-orm";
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
  
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  getReservationsByUser(userId: string): Promise<Reservation[]>;
  getReservationById(id: string): Promise<Reservation | undefined>;
  updateReservationStatus(id: string, status: string): Promise<Reservation | undefined>;
  
  createContact(contact: InsertContact): Promise<ContactSubmission>;
}

export class DatabaseStorage implements IStorage {
  async getAllCars(): Promise<Car[]> {
    return await db.select().from(cars);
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

  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    const [reservation] = await db.insert(reservations).values(insertReservation).returning();
    return reservation;
  }

  async getReservationsByUser(userId: string): Promise<Reservation[]> {
    return await db.select().from(reservations).where(eq(reservations.userId, userId)).orderBy(desc(reservations.createdAt));
  }

  async getReservationById(id: string): Promise<Reservation | undefined> {
    const [reservation] = await db.select().from(reservations).where(eq(reservations.id, id));
    return reservation;
  }

  async updateReservationStatus(id: string, status: string): Promise<Reservation | undefined> {
    const [reservation] = await db.update(reservations).set({ status }).where(eq(reservations.id, id)).returning();
    return reservation;
  }

  async createContact(insertContact: InsertContact): Promise<ContactSubmission> {
    const [contact] = await db.insert(contactSubmissions).values(insertContact).returning();
    return contact;
  }
}

export const storage = new DatabaseStorage();
