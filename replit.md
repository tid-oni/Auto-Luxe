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

#### Component Structure
```
client/src/components/
├── 3d/          # WebGL/Three.js 3D effects
├── effects/     # Animation effects (Magnetic, RevealText, ParallaxCard, AuthModal)
├── layout/      # Layout components (Navbar, Preloader, CustomCursor)
├── sections/    # Page sections (Hero, About, CarShowcase, Contact)
└── ui/          # UI primitives (button, input, dialog)
```

### Backend (Node.js - Replit)
- Location: `server/`
- Express.js with TypeScript
- PostgreSQL with Drizzle ORM
- Token-based admin authentication
- Email/password user authentication with bcrypt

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
- `users` - User accounts with email/password auth
- `sessions` - User sessions
- `reservations` - Car reservations linked to users

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/cars | No | Get all cars |
| GET | /api/cars/featured | No | Get featured cars |
| GET | /api/cars/{id} | No | Get car by ID |
| POST | /api/cars | Admin | Create car |
| PUT | /api/cars/{id} | Admin | Update car |
| DELETE | /api/cars/{id} | Admin | Delete car |
| POST | /api/admin/login | No | Admin login |
| POST | /api/admin/logout | Admin | Admin logout |
| GET | /api/admin/verify | Admin | Verify token |
| POST | /api/contact | User | Submit contact form |
| GET | /api/auth/user | User | Get current user |
| POST | /api/auth/signup | No | Create new account |
| POST | /api/auth/login | No | Login with email/password |
| POST | /api/auth/logout | User | Logout current user |

## Authentication

Two authentication systems:
- **Admin Auth**: Token-based authentication for the `/admin` panel
- **User Auth**: Email/password authentication for customers
  - Sign up with email, password, first name, last name
  - Login with email and password
  - Passwords hashed with bcrypt
  - Session-based authentication

### Wave Button
The circular wave button in the navbar triggers the auth modal:
- When logged out: Shows 3D login modal with sign-in/sign-up forms
- When logged in: Shows user avatar and logs out on click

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

- 2025-12-21: Added email/password authentication with signup/login
- 2025-12-21: Moved auth trigger to wave button with enhanced 3D effects
- 2025-12-21: AuthModal now has sign-in and create-account tabs
- 2025-12-21: Added user authentication to C# backend
- 2025-12-21: Contact form requires authentication
- 2025-12-21: Cleaned up and reorganized frontend component structure
