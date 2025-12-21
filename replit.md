# LUSION.CARS - Luxury Exotic Car Rental Website

## Overview

A premium luxury exotic car rental website with high-end WebGL effects and animations. Dual backend support: Node.js/Express on Replit and C# .NET MVC for Visual Studio.

## Project Architecture

### Frontend (React)
- Location: `client/`
- React with TypeScript
- Three.js / React Three Fiber for 3D effects
- Framer Motion for animations
- Tailwind CSS for styling
- Wouter for routing

### Backend (Node.js - Replit)
- Location: `server/`
- Express.js with TypeScript
- PostgreSQL with Drizzle ORM
- Token-based admin authentication

### Backend (C# .NET MVC - Visual Studio)
- Location: `Backend/LusionCars/`
- ASP.NET Core 8 MVC
- Entity Framework Core with SQLite
- Solution file: `Backend/LusionCars.sln`

## Database

### Replit (PostgreSQL)
- Uses DATABASE_URL environment variable

### Visual Studio (SQLite)
- Location: `Backend/LusionCars/Data/lusioncars.db`

### Tables
- `ContactSubmissions` - Stores contact form submissions
- `Cars` - Vehicle fleet management

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/cars | No | Get all cars |
| GET | /api/cars/featured | No | Get featured cars |
| GET | /api/cars/{id} | No | Get car by ID |
| POST | /api/cars | Yes | Create car |
| PUT | /api/cars/{id} | Yes | Update car |
| DELETE | /api/cars/{id} | Yes | Delete car |
| POST | /api/admin/login | No | Admin login |
| POST | /api/admin/logout | Yes | Admin logout |
| GET | /api/admin/verify | Yes | Verify token |
| POST | /api/contact | No | Submit contact form |

## Admin Panel

Access at `/admin` route. Default credentials:
- Username: `admin`
- Password: `admin123`

**Security:** Change credentials in:
- Replit: Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment variables
- VS: Update `Admin` section in `appsettings.json`

## Visual Studio Setup

1. Open `Backend/LusionCars.sln` in Visual Studio 2022
2. Delete `Data/lusioncars.db` to recreate with new schema
3. Build the solution
4. Press F5 to run

## Recent Changes

- 2025-12-21: Added admin panel with car management to C# backend
- 2025-12-21: Added token-based authentication
- 2025-12-21: Added Cars table and CRUD operations
- 2025-12-21: Migrated backend from Node.js to C# .NET MVC
- 2025-12-21: Switched from MySQL to SQLite for portability
