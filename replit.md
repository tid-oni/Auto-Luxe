# LUSION.CARS - Luxury Exotic Car Rental Website

## Overview

A premium luxury exotic car rental website with high-end WebGL effects and animations. Features a C# .NET MVC backend with SQLite database for Visual Studio compatibility.

## Project Architecture

### Frontend (React)
- Location: `client/`
- React with TypeScript
- Three.js / React Three Fiber for 3D effects
- Framer Motion for animations
- Tailwind CSS for styling
- Wouter for routing

### Backend (C# .NET MVC)
- Location: `Backend/LusionCars/`
- ASP.NET Core 8 MVC
- Entity Framework Core with SQLite
- Solution file: `Backend/LusionCars.sln`

## Database

SQLite database at `Backend/LusionCars/Data/lusioncars.db`

### Tables
- `ContactSubmissions` - Stores contact form submissions

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/contact | Submit contact form |
| GET | /api/contact | Get all submissions |
| GET | /api/contact/{id} | Get by ID |

## Visual Studio Setup

1. Open `Backend/LusionCars.sln` in Visual Studio 2022
2. Build the solution
3. Press F5 to run

## Recent Changes

- 2025-12-21: Migrated backend from Node.js to C# .NET MVC
- 2025-12-21: Switched from MySQL to SQLite for portability
- 2025-12-21: Created Visual Studio solution file
